package assignments_test

import (
	"context"
	"errors"
	"fmt"
	"slices"
	"strings"
	"testing"
	"time"

	"go.laravel.com/config"
	"go.laravel.com/db"
	"go.laravel.com/db/postgres"
	"go.laravel.com/model"

	"app/database/factories"
	"app/modules/organization/models"
	requests "app/modules/organization/requests/assignments"
	"app/modules/organization/services/assignments"
	"app/modules/organization/services/positions"
	"app/tests"
)

func TestAssignmentLockAcrossConnections(t *testing.T) {
	c := tests.New(t)
	ctx, cancel := context.WithTimeout(c.Context(), 10*time.Second)
	defer cancel()
	u := c.Create(factories.User)
	company := models.Company{LegalName: "EMPRESA", NIT: "103"}
	employee := models.Employee{FirstNames: "ANA", LastNames: "DÍAZ", DocumentType: "CC", DocumentNumber: "103"}
	if err := model.Create(ctx, &company); err != nil {
		t.Fatal(err)
	}
	if err := model.Create(ctx, &employee); err != nil {
		t.Fatal(err)
	}
	hire := assignments.Change{Employee: employee.ID, Author: u.ID, Action: "vinculaciones", Save: requests.Save{Company: company.ID, Start: "2020-01-01"}}
	pool, err := db.Open(db.Config{URL: config.From(ctx).Database.URL, MaxConnections: 1}, postgres.Driver)
	if err != nil {
		t.Fatal(err)
	}
	defer pool.Close()
	const identity = "SELECT current_database() AS name,pg_backend_pid() AS pid"
	type session struct {
		Name string
		PID  int `db:"pid"`
	}
	first, err := db.Select[session](ctx, identity)
	if err != nil {
		t.Fatal(err)
	}
	other, err := db.Select[session](pool.Context(ctx), identity)
	if err != nil {
		t.Fatal(err)
	}
	if first[0].Name != other[0].Name || first[0].PID == other[0].PID || !strings.Contains(first[0].Name, "_test") {
		t.Fatal("expected distinct sessions in the same test copy")
	}
	rollback := errors.New("rollback test transaction")
	for _, action := range []string{"vinculaciones", "asignaciones", "ausencias", "desactivar"} {
		err := db.Transaction(ctx, func(holding context.Context) error {
			if err := hire.Apply(holding); err != nil {
				return err
			}
			// The second session must stop at the shared lock, before reading uncommitted records.
			err := db.Transaction(pool.Context(holding), func(other context.Context) error {
				if _, err := db.Exec(other, "SET LOCAL lock_timeout = '200ms'"); err != nil {
					return err
				}
				if action == "desactivar" {
					return positions.UpdateCatalog(other, &company, db.Values{"activa": false})
				}
				contender := hire
				contender.Action = action
				if err := contender.Apply(other); err != nil {
					return err
				}
				return rollback
			})
			var state interface{ SQLState() string }
			if !errors.As(err, &state) || state.SQLState() != "55P03" {
				return fmt.Errorf("%s: expected lock timeout, got %v", action, err)
			}
			t.Logf("%s blocked in independent session", action)
			return rollback
		})
		if err != rollback {
			t.Fatal(err)
		}
		c.AssertDatabaseCount("vinculaciones_laborales", 0)
	}
	if err := hire.Apply(ctx); err != nil {
		t.Fatal(err)
	}
	c.AssertDatabaseCount("vinculaciones_laborales", 1)
}

func TestDeactivationWithOccupiedPosition(t *testing.T) {
	c := tests.New(t)
	ctx := c.Context()
	u := c.Create(factories.User)
	must := func(err error) {
		t.Helper()
		if err != nil {
			t.Fatal(err)
		}
	}
	co := models.Company{LegalName: "SERVIMOTOS", NIT: "103"}
	must(model.Create(ctx, &co))
	site := models.Branch{CompanyID: co.ID, Name: "NORTE", Department: "MAGDALENA", City: "SANTA MARTA", Address: "CALLE 1"}
	must(model.Create(ctx, &site))
	area := models.Area{Name: "POSVENTA"}
	must(model.Create(ctx, &area))
	dept := models.Department{Name: "TALLER", AreaID: area.ID}
	must(model.Create(ctx, &dept))
	title := models.JobTitle{Name: "MECÁNICO", AreaID: area.ID, DepartmentID: &dept.ID}
	must(model.Create(ctx, &title))
	_, err := db.Exec(ctx, "INSERT INTO sede_area(sede_id,area_id,activo,created_at,updated_at) VALUES (?,?,true,now(),now())", site.ID, area.ID)
	must(err)
	type data = map[string]any
	p := data{"name": "TÉCNICO", "active": true, "job_title_id": title.ID, "coverage": "empresa", "company_id": co.ID, "branch_id": site.ID, "companies": []int64{co.ID}}
	const base = "/organizacion/"
	c.ActingAs(&u).PostJSON(base+"puestos", p).AssertRedirect(base + "puestos")
	pos, err := model.Query[models.Position]().Sole(ctx)
	must(err)
	e := models.Employee{FirstNames: "ANA", LastNames: "DÍAZ", DocumentType: "CC", DocumentNumber: "1001"}
	must(model.Create(ctx, &e))
	profile := fmt.Sprintf("%sempleados/%d", base, e.ID)
	history := profile + "/asignaciones"
	c.ActingAs(&u).From(history).PostJSON(profile+"/vinculaciones", data{"company": co.ID, "start": "2020-01-01"}).AssertRedirect(history)
	c.ActingAs(&u).From(history).PostJSON(history, data{"position": pos.ID, "start": "2020-01-02"}).AssertRedirect(history)
	c.ActingAs(&u).PutJSON(profile, data{"first_names": e.FirstNames, "last_names": e.LastNames, "document_type": "CC", "document_number": e.DocumentNumber, "active": false}).AssertInvalid("active")
	p["active"] = false
	c.ActingAs(&u).PutJSON(fmt.Sprintf("%spuestos/%d", base, pos.ID), p).AssertInvalid("active")
	c.AssertDatabaseHas("puestos", db.Values{"id": pos.ID, "activo": true})
	c.AssertDatabaseHas("empleados", db.Values{"id": e.ID, "activo": true})

	for _, item := range []struct {
		table, flag string
		url         string
		body        data
	}{
		{"departamentos", "activo", fmt.Sprintf("areas/%d/departamentos/%d", area.ID, dept.ID), data{"name": dept.Name}},
		{"areas", "activo", fmt.Sprintf("areas/%d", area.ID), data{"name": area.Name}},
		{"cargos", "activo", fmt.Sprintf("cargos/%d", title.ID), data{"name": title.Name, "area_id": area.ID, "department_id": dept.ID}},
		{"sedes", "activa", fmt.Sprintf("sedes/%d", site.ID), data{"company_id": co.ID, "name": site.Name, "address": site.Address, "city": site.City, "department": site.Department}},
		{"empresas", "activa", fmt.Sprintf("empresas/%d", co.ID), data{"legal_name": co.LegalName, "nit": co.NIT}},
	} {
		item.body["active"] = false
		c.ActingAs(&u).PutJSON(base+item.url, item.body).AssertInvalid("active")
		c.AssertDatabaseHas(item.table, db.Values{item.flag: true})
	}
	c.ActingAs(&u).Get(base+"asignaciones").AssertProp("employees.0.current_assignments", 1)
	h, err := assignments.Load(ctx, e.ID)
	must(err)
	day, err := time.Parse(time.DateOnly, h.Today)
	must(err)
	c.ActingAs(&u).From(history).PostJSON(fmt.Sprintf("%s/%d/finalizaciones", history, h.Periods[0].ID), data{"version": h.Periods[0].Version, "end": day.AddDate(0, 0, -1).Format(time.DateOnly), "reason": "Cierre"}).AssertRedirect(history)
	siteURL := fmt.Sprintf("%ssedes/%d", base, site.ID)
	body := data{"company_id": co.ID, "name": site.Name, "address": site.Address, "city": site.City, "department": site.Department, "active": false}
	c.ActingAs(&u).PutJSON(siteURL, body).AssertRedirect(base + "sedes")
	c.ActingAs(&u).PostJSON(history, data{"position": pos.ID, "start": h.Today}).AssertInvalid("position")
	body["active"] = true
	c.ActingAs(&u).PutJSON(siteURL, body).AssertRedirect(base + "sedes")
	c.ActingAs(&u).From(history).PostJSON(history, data{"position": pos.ID, "start": day.AddDate(0, 0, 5).Format(time.DateOnly)}).AssertRedirect(history)
	body["active"] = false
	c.ActingAs(&u).PutJSON(siteURL, body).AssertInvalid("active")
}

func TestSharedCoverageRetainsOneActiveBranch(t *testing.T) {
	c := tests.New(t)
	ctx := c.Context()
	user := c.Create(factories.User)
	must := func(err error) {
		t.Helper()
		if err != nil {
			t.Fatal(err)
		}
	}
	co := models.Company{LegalName: "GRUPO", NIT: "120"}
	must(model.Create(ctx, &co))
	area := models.Area{Name: "TALLER"}
	must(model.Create(ctx, &area))
	title := models.JobTitle{Name: "SUPERVISOR", AreaID: area.ID}
	must(model.Create(ctx, &title))
	pos := models.Position{Name: "SUPERVISOR", JobTitleID: title.ID, Coverage: "empresa", CompanyID: &co.ID, Active: true}
	must(model.Create(ctx, &pos))
	_, err := db.Exec(ctx, "INSERT INTO puesto_empresa(puesto_id,empresa_id) VALUES(?,?)", pos.ID, co.ID)
	must(err)
	var branches []models.Branch
	for _, name := range []string{"CENTRO", "NORTE"} {
		b := models.Branch{CompanyID: co.ID, Name: name, Department: "MAGDALENA", City: "SANTA MARTA", Address: "CALLE 1"}
		must(model.Create(ctx, &b))
		_, err := db.Exec(ctx, "INSERT INTO puesto_sede(puesto_id,empresa_id,sede_id) VALUES(?,?,?)", pos.ID, co.ID, b.ID)
		must(err)
		branches = append(branches, b)
	}
	employee := models.Employee{DocumentType: "CC", DocumentNumber: "101", FirstNames: "ANA", LastNames: "DÍAZ"}
	must(model.Create(ctx, &employee))
	path := fmt.Sprintf("/organizacion/empleados/%d/", employee.ID)
	type data = map[string]any
	history := path + "asignaciones"
	c.ActingAs(&user).From(history).PostJSON(path+"vinculaciones", data{"company": co.ID, "start": "2020-01-01"}).AssertRedirect(history)
	c.ActingAs(&user).From(history).PostJSON(history, data{"position": pos.ID, "start": "2020-01-01"}).AssertRedirect(history)
	for i, b := range branches {
		res := c.ActingAs(&user).PutJSON(fmt.Sprintf("/organizacion/sedes/%d", b.ID), data{"company_id": co.ID, "name": b.Name, "address": b.Address, "city": b.City, "department": b.Department, "active": false})
		if i == 0 {
			res.AssertRedirect("/organizacion/sedes")
		} else {
			res.AssertInvalid("active")
		}
	}
}

func TestTemporaryChangeEffectiveDateAudit(t *testing.T) {
	c := tests.New(t)
	ctx := c.Context()
	u := c.Create(factories.User)
	must := func(err error) {
		t.Helper()
		if err != nil {
			t.Fatal(err)
		}
	}
	company := models.Company{LegalName: "EMPRESA", NIT: "105"}
	employee := models.Employee{FirstNames: "ANA", LastNames: "DÍAZ", DocumentType: "CC", DocumentNumber: "105"}
	area := models.Area{Name: "TALLER"}
	must(model.Create(ctx, &company))
	must(model.Create(ctx, &employee))
	must(model.Create(ctx, &area))
	title := models.JobTitle{Name: "MECÁNICO", AreaID: area.ID}
	must(model.Create(ctx, &title))
	position := models.Position{Name: "TÉCNICO", JobTitleID: title.ID, Coverage: "grupo", Active: true}
	must(model.Create(ctx, &position))
	history, err := assignments.Load(ctx, employee.ID)
	must(err)
	day, err := time.Parse(time.DateOnly, history.Today)
	must(err)
	date := func(days int) string { return day.AddDate(0, 0, days).Format(time.DateOnly) }
	type data = map[string]any
	path := fmt.Sprintf("/organizacion/empleados/%d/", employee.ID)
	list := path + "asignaciones"
	c.ActingAs(&u).From(list).PostJSON(path+"vinculaciones", data{"company": company.ID, "start": date(-5)}).AssertRedirect(list)

	for _, sample := range []struct{ start, observed int }{{-1, 4}, {0, 0}, {2, 2}} {
		start := sample.start
		t.Run(fmt.Sprintf("start_%d", start), func(t *testing.T) {
			rollback := errors.New("rollback sample")
			err := db.Transaction(ctx, func(tx context.Context) error {
				change := assignments.Change{Employee: employee.ID, Author: u.ID, Action: "asignaciones", Save: requests.Save{Position: position.ID, Start: date(start)}}
				if err := change.Apply(tx); err != nil {
					return err
				}
				before, err := assignments.Load(tx, employee.ID)
				if err != nil {
					return err
				}
				period := before.Periods[0]
				edit := assignments.Change{Employee: employee.ID, Author: u.ID, ID: period.ID, Action: "editar", Save: requests.Save{Version: period.Version, Temporary: true, Effective: date(4), End: date(10)}}
				if start < 0 {
					invalidDate := edit
					invalidDate.Effective = date(-1)
					var invalid assignments.Invalid
					if err := invalidDate.Apply(tx); !errors.As(err, &invalid) || invalid.Field != "effective" {
						return fmt.Errorf("expected effective date error, got %v", err)
					}
				}
				if start >= 0 {
					var invalid assignments.Invalid
					if err := edit.Apply(tx); !errors.As(err, &invalid) || invalid.Field != "form" {
						return fmt.Errorf("expected invalid effective date, got %v", err)
					}
					edit.Effective = ""
				}
				if err := edit.Apply(tx); err != nil {
					return err
				}
				after, err := assignments.Load(tx, employee.ID)
				if err != nil {
					return err
				}
				if start < 0 && (len(after.Periods) != 2 || after.Periods[1].End != date(3)) {
					return errors.New("missing original interval")
				}
				if start >= 0 && (len(after.Periods) != 1 || after.Periods[0].ID != period.ID) {
					return errors.New("unexpected split")
				}
				for _, p := range after.Periods {
					if p.Temporary && p.End == date(10) {
						t.Logf("start %s, requested %s, temporary from %s", period.Start, edit.Effective, p.Start)
						if p.Start != date(sample.observed) {
							return fmt.Errorf("unexpected start %s", p.Start)
						}
						return rollback
					}
				}
				return errors.New("missing temporary interval")
			})
			if err != rollback {
				t.Fatal(err)
			}
		})
	}
}

func TestOrganizationReadVolume(t *testing.T) {
	c := tests.New(t)
	ctx := c.Context()
	u := c.Create(factories.User)
	co := models.Company{LegalName: "PRUEBAS", NIT: "104"}
	if err := model.Create(ctx, &co); err != nil {
		t.Fatal(err)
	}
	area := models.Area{Name: "POSVENTA"}
	if err := model.Create(ctx, &area); err != nil {
		t.Fatal(err)
	}
	title := models.JobTitle{Name: "MECÁNICO", AreaID: area.ID}
	if err := model.Create(ctx, &title); err != nil {
		t.Fatal(err)
	}
	var first int
	for _, n := range []int{50, 500} {
		rows, err := db.Select[struct{ ID int64 }](ctx, `WITH sample AS (
SELECT generate_series(?::int,?::int) AS n
),people AS (
INSERT INTO empleados(tipo_documento,numero_documento,nombres,apellidos,created_at,updated_at)
SELECT 'CC',n::text,'PERSONA','PRUEBA '||n,now(),now() FROM sample RETURNING id,numero_documento
),jobs AS (
INSERT INTO vinculaciones_laborales(empleado_id,empresa_id,fecha_ingreso)
SELECT id,?,'2020-01-01' FROM people RETURNING id,empleado_id
),positions AS (
INSERT INTO puestos(cargo_id,cobertura,nombre,created_at,updated_at)
SELECT ?,'grupo','PLAZA '||n,now(),now() FROM sample RETURNING id,nombre
)
INSERT INTO asignaciones(empleado_id,vinculacion_laboral_id,puesto_id,fecha_inicio,principal,estructura_cargo)
SELECT e.id,v.id,p.id,'2020-01-01',true,jsonb_build_object('cargo','MECÁNICO')
FROM people e JOIN jobs v ON v.empleado_id=e.id JOIN positions p ON p.nombre='PLAZA '||e.numero_documento RETURNING puesto_id AS id`, first+1, n, co.ID, title.ID)
		if err != nil {
			t.Fatal(err)
		}
		if len(rows) != n-first {
			t.Fatal("fixture size")
		}
		first = n
		for _, path := range []string{"empleados", "asignaciones", "puestos", fmt.Sprintf("puestos/%d", rows[0].ID)} {
			var times []time.Duration
			var size int
			for i := 0; i < 6; i++ {
				start := time.Now()
				res := c.ActingAs(&u).Get("/organizacion/" + path)
				elapsed := time.Since(start)
				res.AssertOK()
				size = len(res.Body)
				if i > 0 {
					times = append(times, elapsed)
				}
			}
			slices.Sort(times)
			t.Logf("%d %s %d bytes median %v", n, path, size, times[2])
		}
	}
}

package assignments_test

import (
	"fmt"
	"testing"
	"time"

	"go.laravel.com/db"
	"go.laravel.com/model"

	"app/database/factories"
	"app/modules/organization/models"
	"app/modules/organization/services/assignments"
	"app/tests"
)

func TestWorkHistory(t *testing.T) {
	c := tests.New(t)
	ctx := c.Context()
	u := c.Create(factories.User)
	must := func(err error) {
		t.Helper()
		if err != nil {
			t.Fatal(err)
		}
	}
	co := models.Company{LegalName: "SERVIMOTOS", NIT: "1"}
	other := models.Company{LegalName: "MOTOCAR", NIT: "2"}
	must(model.Create(ctx, &co))
	must(model.Create(ctx, &other))
	area := models.Area{Name: "TALLER"}
	must(model.Create(ctx, &area))
	title := models.JobTitle{Name: "MECÁNICO", AreaID: area.ID}
	must(model.Create(ctx, &title))
	var sites []int64
	for _, id := range []int64{co.ID, other.ID} {
		b := models.Branch{CompanyID: id, Name: fmt.Sprint("Sede ", id), Department: "MAGDALENA", City: "SANTA MARTA", Address: "CALLE 1"}
		must(model.Create(ctx, &b))
		_, err := db.Exec(ctx, "INSERT INTO sede_area(sede_id,area_id,activo,created_at,updated_at) VALUES (?,?,true,now(),now())", b.ID, area.ID)
		must(err)
		sites = append(sites, b.ID)
	}
	e := models.Employee{DocumentType: "CC", DocumentNumber: "02", FirstNames: "ANA", LastNames: "DÍAZ"}
	must(model.Create(ctx, &e))
	var ps []int64
	for _, name := range []string{"UNO", "DOS", "TRES"} {
		p := models.Position{Name: name, JobTitleID: title.ID, Coverage: "grupo", Active: true}
		must(model.Create(ctx, &p))
		ps = append(ps, p.ID)
	}
	path := fmt.Sprintf("/organizacion/empleados/%d/", e.ID)
	get := func() assignments.History { h, err := assignments.Load(ctx, e.ID); must(err); return h }
	day, _ := time.Parse(time.DateOnly, get().Today)
	date := func(i int) string { return day.AddDate(0, 0, i).Format(time.DateOnly) }
	type data = map[string]any
	post := func(url string, f data, field string) {
		t.Helper()
		res := c.ActingAs(&u).From(path+"asignaciones").PostJSON(path+url, f)
		if field == "" {
			res.AssertRedirect(path + "asignaciones")
		} else {
			res.AssertInvalid(field)
		}
	}
	hire := data{"company": co.ID, "start": date(-20)}
	c.Post(path+"vinculaciones", nil).AssertRedirect("/login")
	c.ActingAs(&u).PostJSON(path+"vinculaciones", data{"start": "2026-02-31"}).AssertInvalid("company", "start")
	c.ActingAs(&u).PostJSON(path+"ausencias", data{"reason": "  ", "kind": "otro"}).AssertInvalid("reason", "kind", "start", "end")
	c.ActingAs(&u).PostJSON(path+"apoyos", data{"start": date(0) + "T09:00", "end": date(0) + "T12:00", "reason": "Apoyo"}).AssertInvalid("form", "origin", "destination")
	post("vinculaciones", hire, "")
	post("vinculaciones", hire, "start")
	post("asignaciones", data{"position": ps[0], "start": date(-19)}, "")
	post("asignaciones", data{"position": ps[0], "start": date(1)}, "position")
	post("asignaciones", data{"position": ps[1], "start": date(-5), "temporary": true}, "end")
	post("asignaciones", data{"position": ps[1], "start": date(-5)}, "")
	detail := fmt.Sprintf("/organizacion/puestos/%d", ps[0])
	c.Get(detail).AssertRedirect("/login")
	c.ActingAs(&u).Get(detail).AssertOK().AssertInertia("organization/positions/Show").AssertProp("occupations.0.name", "ANA DÍAZ").AssertProp("events.0.kind", "asignaciones")
	c.ActingAs(&u).Get("/organizacion/empresas").AssertProp("companies.0.occupied", 2).
		AssertProp("companies.0.positions", 3).AssertProp("summary.employees", 1)
	c.ActingAs(&u).Get(path+"asignaciones?seccion=general").AssertProp("profile.first_names", "ANA").AssertProp("section", "general")
	c.ActingAs(&u).Get("/organizacion/organigrama").AssertOK().AssertProp("nodes.0.holder", "ANA DÍAZ")
	c.ActingAs(&u).Get(fmt.Sprintf("/organizacion/sedes/%d?personal=true", sites[0])).AssertOK().AssertProp("personal", true).AssertProp("staff.0.status", "Cobertura").AssertProp("staff.2.status", "Vacante")
	c.ActingAs(&u).Get(path+"asignaciones?nueva=true&puesto=1").AssertOK().AssertProp("create", true).AssertProp("history.movements", []any{})
	h := get()
	if len(h.Periods) != 2 || !h.Periods[1].Primary || h.Periods[0].Primary {
		t.Fatal(h)
	}
	c.ActingAs(&u).Get("/organizacion/asignaciones").AssertProp("employees.0.current_assignments", 2).AssertProp("employees.0.position", "UNO")
	action := func(a assignments.Period, kind string, f data, field string) {
		t.Helper()
		f["version"] = a.Version
		post(fmt.Sprintf("asignaciones/%d/%s", a.ID, kind), f, field)
	}
	action(h.Periods[1], "finalizaciones", data{"end": date(0), "reason": "Sin reemplazo"}, "form")
	action(h.Periods[0], "principal", data{"effective": date(0)}, "")
	h = get()
	if len(h.Periods) != 4 || !h.Periods[0].Primary {
		t.Fatal(h)
	}
	a := h.Periods[0]
	action(a, "traslados", data{"position": ps[0], "start": date(4), "reason": "Prueba"}, "position")
	action(a, "traslados", data{"position": ps[2], "start": date(4), "reason": "Cambio"}, "")
	second := models.Employee{DocumentType: "CC", DocumentNumber: "03", FirstNames: "LUIS", LastNames: "PÉREZ"}
	must(model.Create(ctx, &second))
	secondPath := fmt.Sprintf("/organizacion/empleados/%d/", second.ID)
	c.ActingAs(&u).From(secondPath+"asignaciones").PostJSON(secondPath+"vinculaciones", hire).AssertRedirect(secondPath + "asignaciones")
	c.ActingAs(&u).From(secondPath+"asignaciones").PostJSON(secondPath+"asignaciones", data{"position": a.Position, "start": date(4)}).AssertRedirect(secondPath + "asignaciones")
	action(get().Periods[0], "reversiones", data{"reason": "Origen reservado"}, "form")
	otherHistory, err := assignments.Load(ctx, second.ID)
	must(err)
	reserved := otherHistory.Periods[0]
	action(reserved, "anulaciones", data{"reason": "Otro empleado"}, "form")
	c.ActingAs(&u).From(secondPath+"asignaciones").PostJSON(secondPath+fmt.Sprintf("asignaciones/%d/anulaciones", reserved.ID), data{"version": reserved.Version, "reason": "Cambio de plaza"}).AssertRedirect(secondPath + "asignaciones")
	action(get().Periods[0], "reversiones", data{"reason": "Corrección"}, "")
	a = get().Periods[1]
	if a.Position != ps[1] {
		t.Fatal(a)
	}
	editURL := path + fmt.Sprintf("asignaciones/%d", a.ID)
	c.ActingAs(&u).From(path+"asignaciones").PutJSON(editURL, data{"temporary": true, "end": date(5), "version": a.Version}).AssertInvalid("form")
	c.ActingAs(&u).From(path+"asignaciones").PutJSON(editURL, data{"temporary": false, "version": a.Version}).AssertRedirect(path + "asignaciones")
	c.ActingAs(&u).PutJSON(editURL, data{"version": a.Version}).AssertInvalid("form")
	post("apoyos", data{"source": a.ID, "origin": sites[0], "destination": sites[1], "start": date(1) + "T08:00", "end": date(1) + "T12:00", "reason": "Apoyo"}, "")
	c.ActingAs(&u).PutJSON(fmt.Sprintf("/organizacion/sedes/%d", sites[1]), data{"company_id": other.ID, "name": fmt.Sprint("Sede ", other.ID), "address": "CALLE 1", "city": "SANTA MARTA", "department": "MAGDALENA", "active": false}).AssertInvalid("active")
	post("ausencias", data{"kind": "Permiso", "start": date(1) + "T11:00", "end": date(1) + "T12:00", "reason": "Personal"}, "start")
	post("encargos", data{"source": a.ID, "destination": ps[2], "start": date(1) + "T12:00", "end": date(1) + "T16:00", "reason": "Encargo"}, "")
	c.ActingAs(&u).PutJSON(fmt.Sprintf("/organizacion/empresas/%d", other.ID), data{"legal_name": other.LegalName, "nit": other.NIT, "active": false}).AssertInvalid("active")
	post("ausencias", data{"kind": "Permiso", "start": date(2) + "T08:00", "end": date(2) + "T12:00", "reason": "Personal"}, "")
	h = get()
	if len(h.Movements) != 3 {
		t.Fatal(h)
	}
	post(fmt.Sprintf("movimientos/%d/cancelaciones", h.Movements[0].ID), data{"kind": "ausencias"}, "")
	post("asignaciones", data{"position": ps[2], "start": date(1)}, "form")
	post("asignaciones", data{"position": ps[2], "start": date(3), "end": date(3), "temporary": true}, "")
	action(get().Periods[1], "anulaciones", data{"reason": "Cambio de plan"}, "")
	post(fmt.Sprintf("vinculaciones/%d/retiros", h.Jobs[0].ID), data{"start": date(0), "reason": "Retiro"}, "")
	post("vinculaciones", data{"company": other.ID, "start": date(0)}, "")
	c.ActingAs(&u).Get("/organizacion/empleados").AssertProp("employees.0.current_assignments", 0)
	c.ActingAs(&u).Get("/organizacion/empresas").AssertProp("summary.employees", 0)
	post("asignaciones", data{"position": ps[0], "start": date(0)}, "")
	post("asignaciones", data{"position": ps[1], "start": date(1), "end": date(1), "temporary": true}, "")
	activePeriods := func() []assignments.Period {
		var periods []assignments.Period
		for _, p := range get().Periods {
			if p.Active {
				periods = append(periods, p)
			}
		}
		return periods
	}
	action(activePeriods()[0], "principal", data{"effective": date(1)}, "")
	after := activePeriods()
	if !after[0].Primary || after[0].Position != ps[0] || after[0].Start != date(2) {
		t.Fatal(after)
	}
	c.ActingAs(&u).Get(path+"asignaciones").AssertOK().AssertProp("history.jobs.0.company", "MOTOCAR")
	c.ActingAs(&u).Get("/organizacion/empleados").AssertProp("employees.0.current_assignments", 1)
}

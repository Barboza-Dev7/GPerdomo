package positions_test

import (
	"strconv"
	"testing"

	"go.laravel.com/db"
	"go.laravel.com/model"

	"app/database/factories"
	"app/modules/organization/models"
	"app/tests"
)

const path = "/organizacion/puestos"

func TestPositionsCoverageAndHierarchy(t *testing.T) {
	c := tests.New(t)
	ctx := c.Context()
	user := c.Create(factories.User)
	a, b := models.Company{LegalName: "UNO", NIT: "1"}, models.Company{LegalName: "DOS", NIT: "2"}
	for _, co := range []*models.Company{&a, &b} {
		if err := model.Create(ctx, co); err != nil {
			t.Fatal(err)
		}
	}
	branch := models.Branch{CompanyID: a.ID, Name: "NORTE", Department: "MAGDALENA", City: "SANTA MARTA", Address: "CALLE 1"}
	if err := model.Create(ctx, &branch); err != nil {
		t.Fatal(err)
	}
	area := models.Area{Name: "POSVENTA"}
	if err := model.Create(ctx, &area); err != nil {
		t.Fatal(err)
	}
	title := models.JobTitle{Name: "TÉCNICO", AreaID: area.ID}
	if err := model.Create(ctx, &title); err != nil {
		t.Fatal(err)
	}
	data := map[string]any{"job_title_id": title.ID, "coverage": "grupo", "name": "jefe  nacional", "description": "área técnica...", "active": true}
	c.Post(path, nil).AssertRedirect("/login")
	c.ActingAs(&user).PostJSON(path, data).AssertRedirect(path)
	c.AssertDatabaseHas("puestos", db.Values{"nombre": "JEFE NACIONAL", "descripcion": "Área técnica."})
	parent, err := model.Query[models.Position]().First(ctx)
	if err != nil {
		t.Fatal(err)
	}
	c.ActingAs(&user).PostJSON(path, data).AssertInvalid("name")
	url := path + "/" + strconv.FormatInt(parent.ID, 10)
	c.Put(url, nil).AssertRedirect("/login")
	sub := map[string]any{"job_title_id": title.ID, "coverage": "empresa", "company_id": a.ID, "branch_id": branch.ID, "companies": []int64{a.ID}, "branches": []int64{branch.ID}, "parent_id": parent.ID, "name": "técnico", "active": true}
	c.ActingAs(&user).PostJSON(path, sub).AssertInvalid("job_title_id")
	if _, err := db.Exec(ctx, "INSERT INTO sede_area (sede_id,area_id,activo,created_at,updated_at) VALUES (?,?,true,now(),now())", branch.ID, area.ID); err != nil {
		t.Fatal(err)
	}
	c.ActingAs(&user).PostJSON(path, sub).AssertRedirect(path)
	c.ActingAs(&user).Get(path).AssertOK().AssertProp("catalog.positions.1.name", "TÉCNICO").AssertProp("catalog.job_titles.0.active", true)
	child, err := model.Query[models.Position]().WhereEq("nombre", "TÉCNICO").First(ctx)
	if err != nil {
		t.Fatal(err)
	}
	data["active"] = false
	c.ActingAs(&user).PutJSON(url, data).AssertInvalid("active")
	data["active"] = true
	data["parent_id"] = child.ID
	c.ActingAs(&user).PutJSON(url, data).AssertInvalid("parent_id")
	data["parent_id"] = nil
	data["coverage"] = "empresas"
	data["companies"] = []int64{a.ID}
	c.ActingAs(&user).PutJSON(url, data).AssertInvalid("coverage")
	data["companies"] = []int64{a.ID, b.ID}
	data["branches"] = []int64{branch.ID}
	c.ActingAs(&user).PutJSON(url, data).AssertRedirect(path)
	c.ActingAs(&user).PutJSON(url, data).AssertRedirect(path)
	c.AssertDatabaseCount("puesto_empresa", 3)
	c.AssertDatabaseCount("puesto_sede", 2)
	c.AssertDatabaseCount("puesto_eventos", 3)
	c.AssertDatabaseHas("puesto_eventos", db.Values{"tipo": "actualizado", "usuario_id": user.ID, "puesto_id": parent.ID})
	sub["branch_id"] = nil
	sub["branches"] = []int64{}
	c.ActingAs(&user).PostJSON(path, sub).AssertInvalid("parent_id")
	sub["parent_id"] = nil
	sub["quantity"] = 2
	sub["active"] = false
	c.ActingAs(&user).PostJSON(path, sub).AssertInvalid("quantity")
	sub["confirmed"] = []string{"TÉCNICO 01", "TÉCNICO 02"}
	c.ActingAs(&user).PostJSON(path, sub).AssertRedirect(path)
	c.AssertDatabaseHas("puestos", db.Values{"nombre": "TÉCNICO 02", "activo": false})
	c.AssertDatabaseCount("puestos", 4)
	data["coverage"] = "grupo"
	data["companies"] = []int64{}
	data["branches"] = []int64{}
	c.ActingAs(&user).PutJSON(url, data).AssertRedirect(path)
	c.AssertDatabaseCount("puesto_empresa", 3)
	c.AssertDatabaseCount("puesto_sede", 1)
	c.AssertDatabaseCount("puesto_eventos", 6)
}

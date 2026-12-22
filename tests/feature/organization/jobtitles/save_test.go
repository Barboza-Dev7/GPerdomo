package jobtitles_test

import (
	"strconv"
	"strings"
	"testing"

	"go.laravel.com/db"
	"go.laravel.com/model"

	"app/database/factories"
	"app/modules/organization/models"
	"app/tests"
)

const url = "/organizacion/cargos"

func TestJobTitleStoreAndUpdate(t *testing.T) {
	c := tests.New(t)
	user := c.Create(factories.User)
	area := models.Area{Name: "POSVENTA"}
	other := models.Area{Name: "GERENCIA"}
	for _, item := range []*models.Area{&area, &other} {
		if err := model.Create(c.Context(), item); err != nil {
			t.Fatal(err)
		}
	}
	department := models.Department{AreaID: area.ID, Name: "TALLER"}
	if err := model.Create(c.Context(), &department); err != nil {
		t.Fatal(err)
	}
	data := map[string]any{"area_id": area.ID, "department_id": department.ID, "name": "jefe  técnico", "description": "área de GP...", "active": false}
	c.Post(url, nil).AssertRedirect("/login")
	c.ActingAs(&user).PostJSON(url, data).AssertRedirect(url)
	c.AssertDatabaseHas("cargos", db.Values{"nombre": "JEFE TÉCNICO", "descripcion": "Área de GP.", "activo": false, "area_id": area.ID, "departamento_id": department.ID})
	c.ActingAs(&user).Get(url).AssertProp("jobTitles.0.name", "JEFE TÉCNICO").AssertProp("areas.1.departments.0.name", "TALLER")
	title, err := model.Query[models.JobTitle]().First(c.Context())
	if err != nil {
		t.Fatal(err)
	}
	edit := url + "/" + strconv.FormatInt(title.ID, 10)
	c.Put(edit, nil).AssertRedirect("/login")
	data["area_id"] = other.ID
	c.ActingAs(&user).PutJSON(edit, data).AssertInvalid("department_id")
	c.ActingAs(&user).PostJSON(url, data).AssertInvalid("department_id")
	data["department_id"] = nil
	data["description"] = ""
	data["active"] = true
	c.ActingAs(&user).PutJSON(edit, data).AssertRedirect(url)
	c.AssertDatabaseHas("cargos", db.Values{"id": title.ID, "area_id": other.ID, "departamento_id": nil, "descripcion": nil, "activo": true})
	data["name"] = "JEFE TÉCNICO"
	c.ActingAs(&user).PostJSON(url, data).AssertInvalid("name")
	data["area_id"] = area.ID
	c.ActingAs(&user).PostJSON(url, data).AssertRedirect(url)
	c.ActingAs(&user).PutJSON(edit, data).AssertInvalid("name")
	data["department_id"] = department.ID
	c.ActingAs(&user).PostJSON(url, data).AssertRedirect(url)
	c.AssertDatabaseCount("cargos", 3)
}

func TestJobTitleValidation(t *testing.T) {
	c := tests.New(t)
	user := c.Create(factories.User)
	c.ActingAs(&user).PostJSON(url, map[string]any{"name": " "}).AssertInvalid("area_id", "name", "active")
	c.ActingAs(&user).PostJSON(url, map[string]any{"area_id": 999, "name": strings.Repeat("a", 101), "active": true}).AssertInvalid("area_id", "name")
	c.AssertDatabaseCount("cargos", 0)
}

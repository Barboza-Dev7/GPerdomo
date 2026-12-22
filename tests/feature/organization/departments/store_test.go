package departments_test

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

const indexURL = "/organizacion/areas-y-departamentos"

func departmentsURL(id int64) string {
	return "/organizacion/areas/" + strconv.FormatInt(id, 10) + "/departamentos"
}

func TestDepartmentStore(t *testing.T) {
	c := tests.New(t)
	user := c.Create(factories.User)
	first, second := models.Area{Name: "COMERCIAL"}, models.Area{Name: "POSVENTA"}
	for _, area := range []*models.Area{&first, &second} {
		if err := model.Create(c.Context(), area); err != nil {
			t.Fatal(err)
		}
	}
	url := departmentsURL(first.ID)
	c.Post(url, nil).AssertRedirect("/login")
	c.ActingAs(&user).Get(indexURL).AssertProp("areas.0.departments", []any{})
	c.ActingAs(&user).PostJSON(url, map[string]any{
		"name": "gestión  técnica", "description": "área de GP...", "active": false,
	}).AssertRedirect(indexURL)
	c.AssertDatabaseHas("departamentos", db.Values{
		"area_id": first.ID, "nombre": "GESTIÓN TÉCNICA", "descripcion": "Área de GP.", "activo": false,
	})
	c.ActingAs(&user).Get(indexURL).AssertProp("areas.0.departments.0.name", "GESTIÓN TÉCNICA").
		AssertProp("areas.1.departments", []any{})
	data := map[string]any{"name": "Gestión Técnica", "active": true}
	c.ActingAs(&user).PostJSON(url, data).AssertInvalid("name")
	c.ActingAs(&user).PostJSON(departmentsURL(second.ID), data).AssertRedirect(indexURL)
	c.AssertDatabaseCount("departamentos", 2)
}

func TestDepartmentValidation(t *testing.T) {
	c := tests.New(t)
	user := c.Create(factories.User)
	area := models.Area{Name: "POSVENTA"}
	if err := model.Create(c.Context(), &area); err != nil {
		t.Fatal(err)
	}
	url := departmentsURL(area.ID)
	for _, name := range []string{" ", strings.Repeat("a", 101)} {
		c.ActingAs(&user).PostJSON(url, map[string]any{"name": name, "active": true}).AssertInvalid("name")
	}
	c.ActingAs(&user).PostJSON(url, map[string]any{"name": "TALLER"}).AssertInvalid("active")
	c.ActingAs(&user).PostJSON(departmentsURL(0), map[string]any{"name": "TALLER", "active": true}).AssertNotFound()
	c.AssertDatabaseCount("departamentos", 0)
}

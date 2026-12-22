package departments_test

import (
	"strconv"
	"testing"

	"go.laravel.com/db"
	"go.laravel.com/model"

	"app/database/factories"
	"app/modules/organization/models"
	"app/tests"
)

func TestDepartmentUpdateScopedToArea(t *testing.T) {
	c := tests.New(t)
	user := c.Create(factories.User)
	area, other := models.Area{Name: "POSVENTA"}, models.Area{Name: "COMERCIAL"}
	for _, item := range []*models.Area{&area, &other} {
		if err := model.Create(c.Context(), item); err != nil {
			t.Fatal(err)
		}
	}
	department := models.Department{AreaID: area.ID, Name: "TALLER", Description: new("Original.")}
	if err := model.Create(c.Context(), &department); err != nil {
		t.Fatal(err)
	}
	suffix := "/" + strconv.FormatInt(department.ID, 10)
	url := departmentsURL(area.ID) + suffix
	c.Put(url, nil).AssertRedirect("/login")
	data := map[string]any{"name": "servicio técnico", "active": false, "description": ""}
	c.ActingAs(&user).PutJSON(departmentsURL(other.ID)+suffix, data).AssertNotFound()
	c.AssertDatabaseHas("departamentos", db.Values{"id": department.ID, "nombre": "TALLER"})
	c.ActingAs(&user).PutJSON(url, data).AssertRedirect(indexURL)
	c.AssertDatabaseHas("departamentos", db.Values{"id": department.ID, "area_id": area.ID, "nombre": "SERVICIO TÉCNICO", "activo": false, "descripcion": nil})
	c.ActingAs(&user).PostJSON(departmentsURL(area.ID), map[string]any{"name": "repuestos", "active": true}).AssertRedirect(indexURL)
	c.ActingAs(&user).PutJSON(url, map[string]any{"name": "Repuestos", "active": true}).AssertInvalid("name")
	c.ActingAs(&user).Get(indexURL).AssertProp("areas.1.departments.0.name", "REPUESTOS").AssertProp("areas.1.departments.1.active", false)
}

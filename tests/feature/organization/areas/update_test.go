package areas_test

import (
	"strconv"
	"testing"

	"go.laravel.com/db"
	"go.laravel.com/model"

	"app/database/factories"
	"app/modules/organization/models"
	"app/tests"
)

func TestUpdateArea(t *testing.T) {
	c := tests.New(t)
	user := c.Create(factories.User)
	area := models.Area{Name: "GERENCIA", Description: new("Original.")}
	if err := model.Create(c.Context(), &area); err != nil {
		t.Fatal(err)
	}
	path := areasURL + "/" + strconv.FormatInt(area.ID, 10)
	c.Put(path, nil).AssertRedirect("/login")
	c.ActingAs(&user).PostJSON(areasURL, map[string]any{"name": "compras", "active": true}).AssertRedirect(indexURL)
	c.ActingAs(&user).PutJSON(path, map[string]any{"name": "Compras", "active": false}).AssertInvalid("name")
	c.ActingAs(&user).PutJSON(path, map[string]any{"name": "dirección", "description": "", "active": false}).AssertRedirect(indexURL)
	c.AssertDatabaseHas("areas", db.Values{"id": area.ID, "nombre": "DIRECCIÓN", "descripcion": nil, "activo": false})
	c.ActingAs(&user).PutJSON(path, map[string]any{"name": "dirección", "description": "gestión de GP", "active": true}).AssertRedirect(indexURL)
	c.AssertDatabaseHas("areas", db.Values{"id": area.ID, "descripcion": "Gestión de GP.", "activo": true})
}

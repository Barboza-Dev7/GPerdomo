package areas_test

import (
	"strings"
	"testing"

	"go.laravel.com/db"

	"app/database/factories"
	"app/tests"
)

const areasURL = "/organizacion/areas"
const indexURL = "/organizacion/areas-y-departamentos"

func TestCreateArea(t *testing.T) {
	c := tests.New(t)
	user := c.Create(factories.User)
	c.Post(areasURL, nil).AssertRedirect("/login")
	c.ActingAs(&user).Get(indexURL).AssertProp("areas", []any{})
	c.ActingAs(&user).PostJSON(areasURL, map[string]any{
		"name": "gestión  humana", "description": "área de RRHH... ", "active": false,
	}).AssertRedirect(indexURL)
	c.AssertDatabaseHas("areas", db.Values{"nombre": "GESTIÓN HUMANA", "descripcion": "Área de RRHH.", "activo": false})
	c.ActingAs(&user).Get(indexURL).AssertProp("areas.0.name", "GESTIÓN HUMANA").AssertProp("areas.0.active", false)
	c.ActingAs(&user).PostJSON(areasURL, map[string]any{"name": "Gestión Humana", "active": true}).AssertInvalid("name")
	c.AssertDatabaseCount("areas", 1)
}

func TestAreaValidation(t *testing.T) {
	c := tests.New(t)
	user := c.Create(factories.User)
	for _, name := range []string{" ", strings.Repeat("a", 101)} {
		c.ActingAs(&user).PostJSON(areasURL, map[string]any{"name": name, "active": true}).AssertInvalid("name")
	}
	c.ActingAs(&user).PostJSON(areasURL, map[string]any{"name": "Taller"}).AssertInvalid("active")
	c.AssertDatabaseCount("areas", 0)
}

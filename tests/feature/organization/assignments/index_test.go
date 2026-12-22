package assignments_test

import (
	"strconv"
	"testing"

	"go.laravel.com/model"

	"app/database/factories"
	"app/modules/organization/models"
	"app/tests"
)

func TestAssignmentPages(t *testing.T) {
	c := tests.New(t)
	u := c.Create(factories.User)
	const path = "/organizacion/asignaciones"
	c.Get(path).AssertRedirect("/login")
	c.ActingAs(&u).Get(path).AssertOK().AssertInertia("organization/assignments/Index").AssertProp("employees", []any{})
	e := models.Employee{DocumentType: "CC", DocumentNumber: "001", FirstNames: "ANA", LastNames: "DÍAZ"}
	if err := model.Create(c.Context(), &e); err != nil {
		t.Fatal(err)
	}
	c.ActingAs(&u).Get(path).AssertProp("employees.0.name", "ANA DÍAZ").AssertProp("employees.0.current_assignments", 0)
	history := "/organizacion/empleados/" + strconv.FormatInt(e.ID, 10) + "/asignaciones"
	c.Get(history).AssertRedirect("/login")
	c.ActingAs(&u).Get(history).AssertOK().AssertInertia("organization/assignments/History").AssertProp("employee.document_number", "001").AssertPropMissing("employee.email")
	c.ActingAs(&u).Get("/organizacion/empleados/0/asignaciones").AssertNotFound()
}

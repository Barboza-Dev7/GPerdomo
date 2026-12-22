package employees_test

import (
	"testing"

	"app/database/factories"
	"app/tests"
)

func TestEmployeesIndex(t *testing.T) {
	client := tests.New(t)
	client.Get("/organizacion/empleados").AssertRedirect("/login")

	user := client.Create(factories.User)
	client.ActingAs(&user).GetRoute("organization.employees.index").
		AssertOK().AssertInertia("organization/employees/Index").
		AssertProp("employees", []any{})
}

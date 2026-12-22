package positions_test

import (
	"testing"

	"app/database/factories"
	"app/tests"
)

func TestPositionsIndex(t *testing.T) {
	client := tests.New(t)
	client.Get("/organizacion/puestos").AssertRedirect("/login")

	user := client.Create(factories.User)
	client.ActingAs(&user).GetRoute("organization.positions.index").
		AssertOK().AssertInertia("organization/positions/Index").
		AssertProp("catalog.positions", []any{}).AssertProp("catalog.companies", []any{}).
		AssertProp("catalog.branches", []any{}).AssertProp("catalog.job_titles", []any{}).
		AssertProp("catalog.branch_areas", []any{})
}

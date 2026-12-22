package branches_test

import (
	"testing"

	"app/database/factories"
	"app/tests"
)

func TestBranchesIndex(t *testing.T) {
	client := tests.New(t)
	client.Get("/organizacion/sedes").AssertRedirect("/login")

	user := client.Create(factories.User)
	client.ActingAs(&user).GetRoute("organization.branches.index").
		AssertOK().AssertInertia("organization/branches/Index").
		AssertProp("companies", []any{}).
		AssertProp("branches", []any{})
}

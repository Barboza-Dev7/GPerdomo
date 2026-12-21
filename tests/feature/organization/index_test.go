package organization_test

import (
	"testing"

	"app/database/factories"
	"app/tests"
)

func TestOrganizationRequiresLogin(t *testing.T) {
	client := tests.New(t)
	client.Get("/organizacion").AssertRedirect("/login")
}

func TestOrganizationIndex(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	client.ActingAs(&user).GetRoute("organization.index").
		AssertOK().AssertInertia("organization/Index").AssertProp("userName", user.Name)
}

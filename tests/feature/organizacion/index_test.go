package organizacion_test

import (
	"testing"

	"app/database/factories"
	"app/tests"
)

func TestOrganizacionRequiresLogin(t *testing.T) {
	client := tests.New(t)
	client.Get("/organizacion").AssertRedirect("/login")
}

func TestOrganizacionIndex(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	client.ActingAs(&user).GetRoute("organizacion.index").
		AssertOK().AssertInertia("organizacion/Index").AssertProp("userName", user.Name)
}

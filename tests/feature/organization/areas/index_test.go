package areas_test

import (
	"testing"

	"app/database/factories"
	"app/tests"
)

func TestAreasRequiresLogin(t *testing.T) {
	tests.New(t).Get("/organizacion/areas-y-departamentos").AssertRedirect("/login")
}

func TestAreasIndex(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	client.ActingAs(&user).GetRoute("organization.areas.index").
		AssertOK().AssertInertia("organization/areas/Index")
}

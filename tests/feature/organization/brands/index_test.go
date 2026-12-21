package brands_test

import (
	"testing"

	"app/database/factories"
	"app/tests"
)

func TestBrandsRequiresLogin(t *testing.T) {
	client := tests.New(t)
	client.Get("/organizacion/marcas").AssertRedirect("/login")
}

func TestBrandsIndex(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)
	client.ActingAs(&user).GetRoute("organization.brands.index").
		AssertOK().AssertInertia("organization/brands/Index")
}

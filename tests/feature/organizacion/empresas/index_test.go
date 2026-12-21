package empresas_test

import (
	"testing"

	"app/database/factories"
	"app/tests"
)

func TestOrganizacionEmpresasIndex(t *testing.T) {
	client := tests.New(t)
	client.Get(empresasURL).AssertRedirect("/login")

	user := client.Create(factories.User)
	client.ActingAs(&user).Get(empresasURL).
		AssertOK().AssertInertia("organizacion/empresas/Index")
}

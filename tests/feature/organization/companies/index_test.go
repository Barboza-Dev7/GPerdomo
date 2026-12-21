package companies_test

import (
	"testing"

	"app/database/factories"
	"app/tests"
)

func TestOrganizationCompaniesIndex(t *testing.T) {
	client := tests.New(t)
	client.Get(companiesURL).AssertRedirect("/login")

	user := client.Create(factories.User)
	client.ActingAs(&user).Get(companiesURL).
		AssertOK().AssertInertia("organization/companies/Index")
}

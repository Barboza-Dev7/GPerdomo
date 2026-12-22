package branches_test

import (
	"strconv"
	"testing"

	"go.laravel.com/model"

	"app/database/factories"
	"app/modules/organization/models"
	"app/tests"
)

func TestBranchShow(t *testing.T) {
	c := tests.New(t)
	user := c.Create(factories.User)
	company := models.Company{LegalName: "GRUPO SAS", TradeName: new("GRUPO"), NIT: "100"}
	if err := model.Create(c.Context(), &company); err != nil {
		t.Fatal(err)
	}
	branch := models.Branch{CompanyID: company.ID, Name: "CENTRO", Department: "MAGDALENA", City: "SANTA MARTA", Address: "CALLE 1", Active: new(false)}
	if err := model.Create(c.Context(), &branch); err != nil {
		t.Fatal(err)
	}
	path := branchesURL + "/" + strconv.FormatInt(branch.ID, 10)
	c.Get(path).AssertRedirect("/login")
	c.ActingAs(&user).Get(branchesURL + "/0").AssertNotFound()
	c.ActingAs(&user).Get(path).AssertOK().AssertInertia("organization/branches/Show").AssertProp("settings", nil).
		AssertProp("branch.name", "CENTRO").AssertProp("branch.active", false).
		AssertProp("company.legal_name", "GRUPO SAS").AssertProp("company.nit", "100").
		AssertProp("companies.0.name", "GRUPO")
	c.ActingAs(&user).PutJSON(path, map[string]any{
		"company_id": company.ID, "name": "norte", "department": "MAGDALENA", "city": "SANTA MARTA",
		"address": "calle 2", "active": true, "return_to_detail": true,
	}).AssertRedirect(path)
	c.ActingAs(&user).Get(path).AssertProp("branch.name", "NORTE")
	c.ActingAs(&user).Get(branchesURL).AssertProp("branches.0.name", "NORTE")
}

package companies_test

import (
	"testing"

	"go.laravel.com/db"
	"go.laravel.com/model"

	"app/database/factories"
	"app/modules/organization/models"
	"app/tests"
)

func TestOrganizationCompaniesIndex(t *testing.T) {
	client := tests.New(t)
	client.Get(companiesURL).AssertRedirect("/login")

	user := client.Create(factories.User)
	client.ActingAs(&user).Get(companiesURL).
		AssertOK().AssertInertia("organization/companies/Index").
		AssertProp("summary.brands", 0).AssertProp("summary.employees", 0)
}

func TestCompaniesCountDistinctRelatedBrands(t *testing.T) {
	client := tests.New(t)
	ctx := client.Context()
	user := client.Create(factories.User)
	company := models.Company{LegalName: "GRUPO", NIT: "900"}
	if err := model.Create(ctx, &company); err != nil {
		t.Fatal(err)
	}
	brand := models.Brand{Name: "HERO"}
	if err := model.Create(ctx, &brand); err != nil {
		t.Fatal(err)
	}
	for _, name := range []string{"CENTRO", "NORTE"} {
		branch := models.Branch{CompanyID: company.ID, Name: name, Department: "MAGDALENA", City: "SANTA MARTA", Address: "CALLE 1"}
		if err := model.Create(ctx, &branch); err != nil {
			t.Fatal(err)
		}
		if _, err := db.Exec(ctx, "INSERT INTO sede_marca(sede_id, marca_id, created_at, updated_at) VALUES (?, ?, now(), now())", branch.ID, brand.ID); err != nil {
			t.Fatal(err)
		}
	}
	client.ActingAs(&user).Get(companiesURL).AssertProp("summary.brands", 1)
	if _, err := db.Exec(ctx, "UPDATE sede_marca SET activo = false WHERE marca_id = ?", brand.ID); err != nil {
		t.Fatal(err)
	}
	client.ActingAs(&user).Get(companiesURL).AssertProp("summary.brands", 0)
}

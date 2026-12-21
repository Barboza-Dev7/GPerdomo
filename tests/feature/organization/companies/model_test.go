package companies_test

import (
	"testing"

	"go.laravel.com/db"
	"go.laravel.com/model"

	"app/modules/organization/models"
	"app/tests"
)

func TestCompanyActiveByDefault(t *testing.T) {
	client := tests.New(t)
	company := models.Company{LegalName: "Empresa de prueba", NIT: "001234567"}
	if err := model.Create(client.Context(), &company); err != nil {
		t.Fatal(err)
	}

	client.AssertDatabaseHas("empresas", db.Values{
		"id":               company.ID,
		"nit":              "001234567",
		"nombre_comercial": nil,
		"logo":             nil,
		"activa":           true,
	})
}

func TestCompanyCanBeCreatedInactive(t *testing.T) {
	client := tests.New(t)
	company := models.Company{LegalName: "Empresa inactiva", NIT: "123456789", Active: new(false)}
	if err := model.Create(client.Context(), &company); err != nil {
		t.Fatal(err)
	}

	client.AssertDatabaseHas("empresas", db.Values{"id": company.ID, "activa": false})
}

func TestCompaniesRejectDuplicateNIT(t *testing.T) {
	client := tests.New(t)
	first := models.Company{LegalName: "Primera empresa", NIT: "900123456"}
	if err := model.Create(client.Context(), &first); err != nil {
		t.Fatal(err)
	}

	second := models.Company{LegalName: "Segunda empresa", NIT: first.NIT}
	if err := model.Create(client.Context(), &second); !db.IsUniqueViolation(err) {
		t.Fatalf("expected duplicate NIT error, got %v", err)
	}
}

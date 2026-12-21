package empresas_test

import (
	"testing"

	"go.laravel.com/db"
	"go.laravel.com/model"

	"app/modules/organizacion/models"
	"app/tests"
)

func TestEmpresaActivaPorDefecto(t *testing.T) {
	client := tests.New(t)
	empresa := models.Empresa{RazonSocial: "Empresa de prueba", NIT: "001234567"}
	if err := model.Create(client.Context(), &empresa); err != nil {
		t.Fatal(err)
	}

	client.AssertDatabaseHas("empresas", db.Values{
		"id":               empresa.ID,
		"nit":              "001234567",
		"nombre_comercial": nil,
		"logo":             nil,
		"activa":           true,
	})
}

func TestEmpresaPuedeCrearseInactiva(t *testing.T) {
	client := tests.New(t)
	empresa := models.Empresa{RazonSocial: "Empresa inactiva", NIT: "123456789", Activa: new(false)}
	if err := model.Create(client.Context(), &empresa); err != nil {
		t.Fatal(err)
	}

	client.AssertDatabaseHas("empresas", db.Values{"id": empresa.ID, "activa": false})
}

func TestEmpresasNoPuedenCompartirNIT(t *testing.T) {
	client := tests.New(t)
	primera := models.Empresa{RazonSocial: "Primera empresa", NIT: "900123456"}
	if err := model.Create(client.Context(), &primera); err != nil {
		t.Fatal(err)
	}

	segunda := models.Empresa{RazonSocial: "Segunda empresa", NIT: primera.NIT}
	if err := model.Create(client.Context(), &segunda); !db.IsUniqueViolation(err) {
		t.Fatalf("expected duplicate NIT error, got %v", err)
	}
}

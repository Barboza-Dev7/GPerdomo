package employees_test

import (
	"encoding/base64"
	"net/url"
	"strconv"
	"testing"

	"go.laravel.com/db"
	"go.laravel.com/laraveltest"
	"go.laravel.com/model"
	"go.laravel.com/storage"
	"go.laravel.com/webtest"

	"app/database/factories"
	"app/modules/organization/models"
	"app/tests"
)

const employeesURL = "/organizacion/empleados"

func TestEmployeeStore(t *testing.T) {
	c := tests.New(t)
	u := c.Create(factories.User)
	c.Post(employeesURL, nil).AssertRedirect("/login")
	data := map[string]any{"document_type": "CC", "document_number": "00123", "first_names": "lucía  maría", "last_names": "pérez  gómez", "email": "", "phone": "", "photo": nil, "active": true}
	c.ActingAs(&u).PostJSON(employeesURL, data).AssertRedirect(employeesURL)
	c.AssertDatabaseHas("empleados", db.Values{"tipo_documento": "CC", "numero_documento": "00123", "nombres": "LUCÍA MARÍA", "apellidos": "PÉREZ GÓMEZ", "activo": true, "correo": nil, "telefono": nil, "foto": nil})
	c.ActingAs(&u).Get(employeesURL).AssertProp("employees.0.name", "LUCÍA MARÍA PÉREZ GÓMEZ").AssertProp("employees.0.current_assignments", 0)
	c.ActingAs(&u).Get("/organizacion").AssertProp("totalEmployees", 1)
	c.ActingAs(&u).PostJSON(employeesURL, data).AssertInvalid("document_number")
	data["email"] = "invalid"
	data["document_type"] = "XX"
	data["first_names"] = " "
	c.ActingAs(&u).PostJSON(employeesURL, data).AssertInvalid("email", "document_type", "first_names")
	c.AssertDatabaseCount("empleados", 1)
}

func TestEmployeePhoto(t *testing.T) {
	c := tests.New(t, laraveltest.FakeDisk("local"), laraveltest.FakeDisk("public"))
	u := c.Create(factories.User)
	form := url.Values{"document_type": {"CC"}, "document_number": {"123"}, "first_names": {"Ana"}, "last_names": {"Díaz"}, "phone": {"123"}, "email": {"ANA@EXAMPLE.COM"}, "active": {"0"}}
	photo := func(encoded string) webtest.File {
		content, err := base64.StdEncoding.DecodeString(encoded)
		if err != nil {
			t.Fatal(err)
		}
		return webtest.File{Field: "photo", Name: "foto.webp", Content: content}
	}
	wide := photo("UklGRiQAAABXRUJQVlA4IBgAAAAwAQCdASoQAAkAAQAcJaQAA3AA/v4G0AA=")
	square := photo("UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA")
	c.ActingAs(&u).Upload(employeesURL, form, wide).AssertInvalid("photo")
	c.ActingAs(&u).Upload(employeesURL, form, square).AssertRedirect(employeesURL)
	employee, err := model.Query[models.Employee]().Sole(c.Context())
	if err != nil || employee.Photo == nil {
		t.Fatalf("missing employee photo: %v", err)
	}
	c.AssertDatabaseHas("empleados", db.Values{"activo": false, "correo": "ana@example.com"})
	c.Disk("local").AssertExists(*employee.Photo)
	c.Disk("public").AssertMissing(*employee.Photo)
	path := employeesURL + "/" + strconv.FormatInt(employee.ID, 10) + "/foto"
	c.Get(path).AssertRedirect("/login")
	c.ActingAs(&u).Get(path).AssertOK()
	c.ActingAs(&u).Get(employeesURL).AssertProp("employees.0.photo_url", path)
	c.ActingAs(&u).Upload(employeesURL, form, square).AssertInvalid("document_number")
	for file, err := range storage.Use("local").Files(c.Context(), "organizacion/empleados/fotos") {
		if err != nil || file != *employee.Photo {
			t.Fatalf("unexpected file after duplicate: %s %v", file, err)
		}
	}
}

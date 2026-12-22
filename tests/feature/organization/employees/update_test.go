package employees_test

import (
	"bytes"
	"encoding/base64"
	"mime/multipart"
	"net/http"
	"net/http/httptest"
	"net/url"
	"strconv"
	"testing"

	"go.laravel.com/db"
	"go.laravel.com/laraveltest"
	"go.laravel.com/model"

	"app/database/factories"
	"app/modules/organization/models"
	"app/tests"
)

func updateWithPhoto(t *testing.T, path string, form url.Values, content []byte) *http.Request {
	t.Helper()
	var body bytes.Buffer
	w := multipart.NewWriter(&body)
	for key := range form {
		if err := w.WriteField(key, form.Get(key)); err != nil {
			t.Fatal(err)
		}
	}
	part, err := w.CreateFormFile("photo", "nueva.webp")
	if err != nil {
		t.Fatal(err)
	}
	if _, err = part.Write(content); err != nil {
		t.Fatal(err)
	}
	if err = w.Close(); err != nil {
		t.Fatal(err)
	}
	req := httptest.NewRequest(http.MethodPut, path, &body)
	req.Header.Set("Content-Type", w.FormDataContentType())
	return req
}

func TestEmployeeUpdate(t *testing.T) {
	c := tests.New(t, laraveltest.FakeDisk("local"))
	user := c.Create(factories.User)
	e := models.Employee{DocumentType: "CC", DocumentNumber: "001", FirstNames: "ANA", LastNames: "DÍAZ"}
	other := models.Employee{DocumentType: "CC", DocumentNumber: "002", FirstNames: "LUIS", LastNames: "PÉREZ"}
	for _, employee := range []*models.Employee{&e, &other} {
		if err := model.Create(c.Context(), employee); err != nil {
			t.Fatal(err)
		}
	}
	path := employeesURL + "/" + strconv.FormatInt(e.ID, 10)
	c.Get(path + "/editar").AssertRedirect("/login")
	c.Put(path, nil).AssertRedirect("/login")
	c.ActingAs(&user).Get(path+"/editar").AssertOK().AssertJSONPath("document_number", "001").AssertJSONPath("first_names", "ANA").AssertJSONMissingPath("photo")
	c.ActingAs(&user).Get(employeesURL).AssertProp("employees.0.document_number", "001").AssertPropMissing("employees.0.email")
	form := url.Values{"document_type": {"CC"}, "document_number": {"001"}, "first_names": {"ana  maría"}, "last_names": {"díaz"}, "active": {"0"}, "email": {"ANA@EXAMPLE.COM"}}
	square, err := base64.StdEncoding.DecodeString("UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA")
	if err != nil {
		t.Fatal(err)
	}
	c.ActingAs(&user).Do(updateWithPhoto(t, path, form, square)).AssertRedirect(employeesURL)
	c.AssertDatabaseHas("empleados", db.Values{"id": e.ID, "nombres": "ANA MARÍA", "activo": false, "correo": "ana@example.com"})
	photo := func() string {
		row, err := model.Find[models.Employee](c.Context(), e.ID)
		if err != nil || row.Photo == nil {
			t.Fatalf("missing photo: %v", err)
		}
		return *row.Photo
	}
	first := photo()
	form.Set("document_number", "002")
	form.Set("active", "1")
	c.ActingAs(&user).Do(updateWithPhoto(t, path, form, square)).AssertInvalid("document_number")
	c.AssertDatabaseHas("empleados", db.Values{"id": e.ID, "numero_documento": "001", "foto": first, "activo": false})
	c.Disk("local").AssertExists(first)
	form.Set("document_number", "003")
	form.Set("email", "")
	c.ActingAs(&user).Put(path, form).AssertRedirect(employeesURL)
	c.AssertDatabaseHas("empleados", db.Values{"id": e.ID, "numero_documento": "003", "foto": first, "activo": true, "correo": nil})
	c.ActingAs(&user).Do(updateWithPhoto(t, path, form, []byte("invalid"))).AssertInvalid("photo")
	c.Disk("local").AssertExists(first)
	c.ActingAs(&user).Do(updateWithPhoto(t, path, form, square)).AssertRedirect(employeesURL)
	second := photo()
	c.Disk("local").AssertMissing(first)
	c.Disk("local").AssertExists(second)
	form.Set("remove_photo", "1")
	c.ActingAs(&user).Put(path, form).AssertRedirect(employeesURL)
	c.Disk("local").AssertMissing(second)
	c.AssertDatabaseHas("empleados", db.Values{"id": e.ID, "foto": nil})
	c.ActingAs(&user).Get(path + "/foto").AssertNotFound()
}

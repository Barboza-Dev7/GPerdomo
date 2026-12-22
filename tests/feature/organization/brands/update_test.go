package brands_test

import (
	"bytes"
	"mime/multipart"
	"net/http"
	"net/http/httptest"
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

func TestBrandUpdate(t *testing.T) {
	c := tests.New(t)
	user := c.Create(factories.User)
	brand := models.Brand{Name: "Original", Description: new("Prueba")}
	if err := model.Create(c.Context(), &brand); err != nil {
		t.Fatal(err)
	}
	path := brandsURL + "/" + strconv.FormatInt(brand.ID, 10)
	data := url.Values{"name": {"Original"}, "description": {""}, "active": {"0"}}
	c.Put(path, data).AssertRedirect("/login")
	c.ActingAs(&user).Put(brandsURL+"/999999", data).AssertNotFound()
	c.ActingAs(&user).Put(path, data).AssertRedirect(brandsURL)
	c.AssertDatabaseHas("marcas", db.Values{"id": brand.ID, "nombre": "ORIGINAL", "descripcion": nil, "activa": false})
	data.Set("name", " ")
	c.ActingAs(&user).Put(path, data).AssertInvalid("name")
	c.ActingAs(&user).PutJSON(path, map[string]any{"name": "Nueva  marca", "description": "área de GP.", "active": true, "logo": nil, "remove_logo": false}).AssertRedirect(brandsURL)
	c.AssertDatabaseHas("marcas", db.Values{"id": brand.ID, "nombre": "NUEVA MARCA", "descripcion": "Área de GP.", "activa": true})
	c.AssertDatabaseCount("marcas", 1)
}

func updateWithLogo(t *testing.T, path, name string, height int) *http.Request {
	t.Helper()
	var body bytes.Buffer
	w := multipart.NewWriter(&body)
	if err := w.WriteField("name", name); err != nil {
		t.Fatal(err)
	}
	part, err := w.CreateFormFile("logo", "nuevo.png")
	if err != nil {
		t.Fatal(err)
	}
	if _, err := part.Write(webtest.FakeImage("logo", "nuevo.png", 60, height).Content); err != nil {
		t.Fatal(err)
	}
	if err := w.Close(); err != nil {
		t.Fatal(err)
	}
	req := httptest.NewRequest("PUT", path, &body)
	req.Header.Set("Content-Type", w.FormDataContentType())
	return req
}

func TestBrandUpdateLogo(t *testing.T) {
	c := tests.New(t, laraveltest.FakeDisk("local"))
	user := c.Create(factories.User)
	data := url.Values{"name": {"Original"}}
	c.ActingAs(&user).Upload(brandsURL, data, webtest.FakeImage("logo", "original.png", 48, 48)).AssertRedirect(brandsURL)
	brand, err := model.Query[models.Brand]().Sole(c.Context())
	if err != nil || brand.Logo == nil {
		t.Fatalf("logo inicial: %v", err)
	}
	path := brandsURL + "/" + strconv.FormatInt(brand.ID, 10)
	c.ActingAs(&user).Put(path, data).AssertRedirect(brandsURL)
	c.AssertDatabaseHas("marcas", db.Values{"id": brand.ID, "logo": *brand.Logo})
	c.ActingAs(&user).Do(updateWithLogo(t, path, "Original", 61)).AssertInvalid("logo")
	if err := model.Create(c.Context(), &models.Brand{Name: "Otra"}); err != nil {
		t.Fatal(err)
	}
	c.ActingAs(&user).Do(updateWithLogo(t, path, "OTRA", 60)).AssertInvalid("name")
	c.AssertDatabaseHas("marcas", db.Values{"id": brand.ID, "nombre": "ORIGINAL", "logo": *brand.Logo})
	c.Disk("local").AssertExists(*brand.Logo)
	for file, err := range storage.Use("local").Files(c.Context(), "organizacion/marcas/logos") {
		if err != nil || file != *brand.Logo {
			t.Fatalf("archivo inesperado: %s, %v", file, err)
		}
	}
	c.ActingAs(&user).Do(updateWithLogo(t, path, "Original", 60)).AssertRedirect(brandsURL)
	updated, err := model.Find[models.Brand](c.Context(), brand.ID)
	if err != nil || updated.Logo == nil || *updated.Logo == *brand.Logo {
		t.Fatalf("reemplazo: %v", err)
	}
	c.Disk("local").AssertMissing(*brand.Logo)
	c.Disk("local").AssertExists(*updated.Logo)
	data.Set("remove_logo", "1")
	c.ActingAs(&user).Put(path, data).AssertRedirect(brandsURL)
	c.Disk("local").AssertMissing(*updated.Logo)
	c.AssertDatabaseHas("marcas", db.Values{"id": brand.ID, "logo": nil})
}

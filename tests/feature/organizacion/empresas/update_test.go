package empresas_test

import (
	"bytes"
	"mime/multipart"
	"net/http/httptest"
	"net/url"
	"strconv"
	"testing"

	"go.laravel.com/db"
	"go.laravel.com/laraveltest"
	"go.laravel.com/model"
	"go.laravel.com/webtest"

	"app/database/factories"
	"app/modules/organizacion/models"
	"app/tests"
)

func TestEmpresaUpdate(t *testing.T) {
	c := tests.New(t)
	user := c.Create(factories.User)
	a := models.Empresa{RazonSocial: "Original", NIT: "001", NombreComercial: new("Uno")}
	b := models.Empresa{RazonSocial: "Otra", NIT: "002"}
	for _, e := range []*models.Empresa{&a, &b} {
		if err := model.Create(c.Context(), e); err != nil {
			t.Fatal(err)
		}
	}
	path := empresasURL + "/" + strconv.FormatInt(a.ID, 10)
	data := url.Values{"razon_social": {"Actualizada"}, "nombre_comercial": {""}, "nit": {"001"}, "activa": {"0"}}
	c.Put(path, data).AssertRedirect("/login")
	c.ActingAs(&user).Put(empresasURL+"/999999", data).AssertNotFound()
	c.ActingAs(&user).Put(path, data).AssertRedirect(empresasURL)
	c.AssertDatabaseHas("empresas", db.Values{"id": a.ID, "razon_social": "Actualizada", "nombre_comercial": nil, "nit": "001", "activa": false})
	data.Set("nit", "002")
	c.ActingAs(&user).Put(path, data).AssertInvalid("nit")
	c.AssertDatabaseCount("empresas", 2)
	c.AssertDatabaseHas("empresas", db.Values{"id": a.ID, "nit": "001"})
}

func TestEmpresaUpdateLogo(t *testing.T) {
	c := tests.New(t, laraveltest.FakeDisk("local"))
	user := c.Create(factories.User)
	data := url.Values{"razon_social": {"Empresa"}, "nit": {"123"}}
	c.ActingAs(&user).Upload(empresasURL, data, webtest.FakeImage("logo", "original.png", 48, 48)).AssertRedirect(empresasURL)
	e, err := model.Query[models.Empresa]().Sole(c.Context())
	if err != nil || e.Logo == nil {
		t.Fatalf("logo inicial: %v", err)
	}
	path := empresasURL + "/" + strconv.FormatInt(e.ID, 10)
	c.ActingAs(&user).PutJSON(path, map[string]any{"razon_social": "Nuevo nombre", "nit": "456", "logo": nil, "activa": true, "quitar_logo": false}).AssertRedirect(empresasURL)
	c.AssertDatabaseHas("empresas", db.Values{"id": e.ID, "logo": *e.Logo, "nit": "456"})

	var body bytes.Buffer
	w := multipart.NewWriter(&body)
	if err := w.WriteField("razon_social", "Nuevo nombre"); err != nil {
		t.Fatal(err)
	}
	if err := w.WriteField("nit", "456"); err != nil {
		t.Fatal(err)
	}
	part, err := w.CreateFormFile("logo", "nuevo.png")
	if err != nil {
		t.Fatal(err)
	}
	if _, err := part.Write(webtest.FakeImage("logo", "nuevo.png", 60, 60).Content); err != nil {
		t.Fatal(err)
	}
	if err := w.Close(); err != nil {
		t.Fatal(err)
	}
	req := httptest.NewRequest("PUT", path, &body)
	req.Header.Set("Content-Type", w.FormDataContentType())
	c.ActingAs(&user).Do(req).AssertRedirect(empresasURL)
	updated, err := model.Find[models.Empresa](c.Context(), e.ID)
	if err != nil || updated.Logo == nil || *updated.Logo == *e.Logo {
		t.Fatalf("reemplazo del logo: %v", err)
	}
	c.Disk("local").AssertMissing(*e.Logo)
	c.Disk("local").AssertExists(*updated.Logo)
	if updated.UpdatedAt == nil || (e.UpdatedAt != nil && !updated.UpdatedAt.After(*e.UpdatedAt)) {
		t.Fatal("no se actualizó la versión del logo")
	}
	c.ActingAs(&user).Get(empresasURL).AssertProp("empresas.0.logo_url", path+"/logo?v="+strconv.FormatInt(updated.UpdatedAt.UnixMicro(), 10))
	data.Set("quitar_logo", "1")
	c.ActingAs(&user).Put(path, data).AssertRedirect(empresasURL)
	c.Disk("local").AssertMissing(*updated.Logo)
	c.AssertDatabaseHas("empresas", db.Values{"id": e.ID, "logo": nil})
}

package companies_test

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
	"go.laravel.com/webtest"

	"app/database/factories"
	"app/modules/organization/models"
	"app/tests"
)

func TestCompanyUpdate(t *testing.T) {
	c := tests.New(t)
	user := c.Create(factories.User)
	a := models.Company{LegalName: "Original", NIT: "001", TradeName: new("Uno")}
	b := models.Company{LegalName: "Otra", NIT: "002"}
	for _, e := range []*models.Company{&a, &b} {
		if err := model.Create(c.Context(), e); err != nil {
			t.Fatal(err)
		}
	}
	path := companiesURL + "/" + strconv.FormatInt(a.ID, 10)
	data := url.Values{"legal_name": {"Actualizada"}, "trade_name": {""}, "nit": {"001"}, "active": {"0"}}
	c.Put(path, data).AssertRedirect("/login")
	c.ActingAs(&user).Put(companiesURL+"/999999", data).AssertNotFound()
	c.ActingAs(&user).Put(path, data).AssertRedirect(companiesURL)
	c.AssertDatabaseHas("empresas", db.Values{"id": a.ID, "razon_social": "ACTUALIZADA", "nombre_comercial": nil, "nit": "001", "activa": false})
	data.Set("nit", "002")
	c.ActingAs(&user).Put(path, data).AssertInvalid("nit")
	c.AssertDatabaseCount("empresas", 2)
	c.AssertDatabaseHas("empresas", db.Values{"id": a.ID, "nit": "001"})
}

func TestCompanyUpdateLogo(t *testing.T) {
	c := tests.New(t, laraveltest.FakeDisk("local"))
	user := c.Create(factories.User)
	data := url.Values{"legal_name": {"Company"}, "nit": {"123"}}
	c.ActingAs(&user).Upload(companiesURL, data, webtest.FakeImage("logo", "original.png", 48, 48)).AssertRedirect(companiesURL)
	e, err := model.Query[models.Company]().Sole(c.Context())
	if err != nil || e.Logo == nil {
		t.Fatalf("logo inicial: %v", err)
	}
	path := companiesURL + "/" + strconv.FormatInt(e.ID, 10)
	c.ActingAs(&user).PutJSON(path, map[string]any{"legal_name": "Nuevo nombre", "nit": "456", "logo": nil, "active": true, "remove_logo": false}).AssertRedirect(companiesURL)
	c.AssertDatabaseHas("empresas", db.Values{"id": e.ID, "logo": *e.Logo, "nit": "456"})

	c.ActingAs(&user).Do(updateWithLogo(t, path, 59)).AssertInvalid("logo")
	c.AssertDatabaseHas("empresas", db.Values{"id": e.ID, "logo": *e.Logo})
	c.Disk("local").AssertExists(*e.Logo)
	c.ActingAs(&user).Do(updateWithLogo(t, path, 60)).AssertRedirect(companiesURL)
	updated, err := model.Find[models.Company](c.Context(), e.ID)
	if err != nil || updated.Logo == nil || *updated.Logo == *e.Logo {
		t.Fatalf("reemplazo del logo: %v", err)
	}
	c.Disk("local").AssertMissing(*e.Logo)
	c.Disk("local").AssertExists(*updated.Logo)
	if updated.UpdatedAt == nil || (e.UpdatedAt != nil && !updated.UpdatedAt.After(*e.UpdatedAt)) {
		t.Fatal("no se actualizó la versión del logo")
	}
	c.ActingAs(&user).Get(companiesURL).AssertProp("companies.0.logo_url", path+"/logo?v="+strconv.FormatInt(updated.UpdatedAt.UnixMicro(), 10))
	data.Set("remove_logo", "1")
	c.ActingAs(&user).Put(path, data).AssertRedirect(companiesURL)
	c.Disk("local").AssertMissing(*updated.Logo)
	c.AssertDatabaseHas("empresas", db.Values{"id": e.ID, "logo": nil})
}

func updateWithLogo(t *testing.T, path string, height int) *http.Request {
	t.Helper()
	var body bytes.Buffer
	w := multipart.NewWriter(&body)
	if err := w.WriteField("legal_name", "Nuevo nombre"); err != nil {
		t.Fatal(err)
	}
	if err := w.WriteField("nit", "456"); err != nil {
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

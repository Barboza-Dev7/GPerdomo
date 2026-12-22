package companies_test

import (
	"net/url"
	"strconv"
	"strings"
	"testing"

	"go.laravel.com/laraveltest"
	"go.laravel.com/model"
	"go.laravel.com/storage"
	"go.laravel.com/webtest"

	"app/database/factories"
	"app/modules/organization/models"
	"app/tests"
)

const companiesURL = "/organizacion/empresas"

func TestCompanyRequiresSession(t *testing.T) {
	c := tests.New(t)
	c.Post(companiesURL, url.Values{}).AssertRedirect("/login")
	c.Get(companiesURL + "/1/logo").AssertRedirect("/login")
}

func TestCompanyWithPrivateLogo(t *testing.T) {
	c := tests.New(t, laraveltest.FakeDisk("local"), laraveltest.FakeDisk("public"))
	user := c.Create(factories.User)
	data := url.Values{"legal_name": {"compañía Uno"}, "trade_name": {"Única"}, "nit": {"00123"}, "active": {"0"}}
	logo := webtest.FakeImage("logo", "brand.png", 64, 64)
	c.ActingAs(&user).Upload(companiesURL, data, logo).AssertRedirect(companiesURL)
	e, err := model.Query[models.Company]().Sole(c.Context())
	if err != nil {
		t.Fatal(err)
	}
	if e.Logo == nil || !strings.HasPrefix(*e.Logo, "organizacion/empresas/logos/") || e.Active == nil || *e.Active || e.NIT != "00123" {
		t.Fatalf("empresa incorrecta: %+v", e)
	}
	c.Disk("local").AssertExists(*e.Logo)
	if e.LegalName != "COMPAÑÍA UNO" || e.TradeName == nil || *e.TradeName != "ÚNICA" {
		t.Fatal("expected uppercase legal and trade names")
	}
	c.Disk("public").AssertMissing(*e.Logo)
	path := companiesURL + "/" + strconv.FormatInt(e.ID, 10) + "/logo"
	if e.UpdatedAt != nil {
		path += "?v=" + strconv.FormatInt(e.UpdatedAt.UnixMicro(), 10)
	}
	c.ActingAs(&user).Get(path).AssertOK().AssertHeader("Content-Type", "image/png")
	c.ActingAs(&user).Get(companiesURL).AssertOK().AssertProp("companies.0.logo_url", path)
	c.ActingAs(&user).Get("/organizacion").AssertProp("totalCompanies", 1)
	c.ActingAs(&user).Upload(companiesURL, data, logo).AssertInvalid("nit")
	for path, err := range storage.Use("local").Files(c.Context(), "organizacion/empresas/logos") {
		if err != nil || path != *e.Logo {
			t.Fatalf("logo inesperado: %v, error: %v", path, err)
		}
	}
}

func TestCompanyWithoutLogo(t *testing.T) {
	c := tests.New(t)
	user := c.Create(factories.User)
	c.ActingAs(&user).PostJSON(companiesURL, map[string]any{
		"legal_name": "Dos", "nit": "123", "trade_name": "", "logo": nil, "active": true,
	}).AssertRedirect(companiesURL)
	e, err := model.Query[models.Company]().Sole(c.Context())
	if err != nil {
		t.Fatal(err)
	}
	if e.Logo != nil || e.Active == nil || !*e.Active {
		t.Fatal("valores predeterminados incorrectos")
	}
	c.ActingAs(&user).Get(companiesURL + "/" + strconv.FormatInt(e.ID, 10) + "/logo").AssertNotFound()
}

func TestCompanyRejectsInvalidInput(t *testing.T) {
	c := tests.New(t, laraveltest.FakeDisk("local"))
	user := c.Create(factories.User)
	c.ActingAs(&user).Post(companiesURL, url.Values{}).AssertInvalid("nit", "legal_name")
	data := url.Values{"nit": {"456"}, "legal_name": {"Tres"}}
	c.ActingAs(&user).Upload(companiesURL, data, webtest.File{Field: "logo", Name: "logo.png", Content: []byte("sin imagen")}).AssertInvalid("logo")
	c.ActingAs(&user).Upload(companiesURL, data, webtest.FakeFile("logo", "logo.png", 2049)).AssertInvalid("logo")
	c.ActingAs(&user).Upload(companiesURL, data, webtest.FakeImage("logo", "logo.png", 501, 500)).AssertInvalid("logo")
	c.AssertDatabaseCount("empresas", 0)
}

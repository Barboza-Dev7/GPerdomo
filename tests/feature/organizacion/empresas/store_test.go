package empresas_test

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
	"app/modules/organizacion/models"
	"app/tests"
)

const empresasURL = "/organizacion/empresas"

func TestEmpresaRequiresSession(t *testing.T) {
	c := tests.New(t)
	c.Post(empresasURL, url.Values{}).AssertRedirect("/login")
	c.Get(empresasURL + "/1/logo").AssertRedirect("/login")
}

func TestEmpresaConLogoPrivado(t *testing.T) {
	c := tests.New(t, laraveltest.FakeDisk("local"), laraveltest.FakeDisk("public"))
	user := c.Create(factories.User)
	data := url.Values{"razon_social": {"Empresa Uno"}, "nombre_comercial": {"Uno"}, "nit": {"00123"}, "activa": {"0"}}
	logo := webtest.FakeImage("logo", "marca.png", 64, 64)
	c.ActingAs(&user).Upload(empresasURL, data, logo).AssertRedirect(empresasURL)
	e, err := model.Query[models.Empresa]().Sole(c.Context())
	if err != nil {
		t.Fatal(err)
	}
	if e.Logo == nil || !strings.HasPrefix(*e.Logo, "organizacion/empresas/logos/") || e.Activa == nil || *e.Activa || e.NIT != "00123" {
		t.Fatalf("empresa incorrecta: %+v", e)
	}
	c.Disk("local").AssertExists(*e.Logo)
	c.Disk("public").AssertMissing(*e.Logo)
	path := empresasURL + "/" + strconv.FormatInt(e.ID, 10) + "/logo"
	if e.UpdatedAt != nil {
		path += "?v=" + strconv.FormatInt(e.UpdatedAt.UnixMicro(), 10)
	}
	c.ActingAs(&user).Get(path).AssertOK().AssertHeader("Content-Type", "image/png")
	c.ActingAs(&user).Get(empresasURL).AssertOK().AssertProp("empresas.0.logo_url", path)
	c.ActingAs(&user).Get("/organizacion").AssertProp("totalEmpresas", 1)
	c.ActingAs(&user).Upload(empresasURL, data, logo).AssertInvalid("nit")
	for path, err := range storage.Use("local").Files(c.Context(), "organizacion/empresas/logos") {
		if err != nil || path != *e.Logo {
			t.Fatalf("logo inesperado: %v, error: %v", path, err)
		}
	}
}

func TestEmpresaSinLogo(t *testing.T) {
	c := tests.New(t)
	user := c.Create(factories.User)
	c.ActingAs(&user).PostJSON(empresasURL, map[string]any{
		"razon_social": "Dos", "nit": "123", "nombre_comercial": "", "logo": nil, "activa": true,
	}).AssertRedirect(empresasURL)
	e, err := model.Query[models.Empresa]().Sole(c.Context())
	if err != nil {
		t.Fatal(err)
	}
	if e.Logo != nil || e.Activa == nil || !*e.Activa {
		t.Fatal("valores predeterminados incorrectos")
	}
	c.ActingAs(&user).Get(empresasURL + "/" + strconv.FormatInt(e.ID, 10) + "/logo").AssertNotFound()
}

func TestEmpresaRechazaDatosInvalidos(t *testing.T) {
	c := tests.New(t, laraveltest.FakeDisk("local"))
	user := c.Create(factories.User)
	c.ActingAs(&user).Post(empresasURL, url.Values{}).AssertInvalid("nit", "razon_social")
	data := url.Values{"nit": {"456"}, "razon_social": {"Tres"}}
	c.ActingAs(&user).Upload(empresasURL, data, webtest.File{Field: "logo", Name: "logo.png", Content: []byte("sin imagen")}).AssertInvalid("logo")
	c.ActingAs(&user).Upload(empresasURL, data, webtest.FakeFile("logo", "logo.png", 2049)).AssertInvalid("logo")
	c.AssertDatabaseCount("empresas", 0)
}

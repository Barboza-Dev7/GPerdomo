package brands_test

import (
	"net/url"
	"strconv"
	"strings"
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

const brandsURL = "/organizacion/marcas"

func TestBrandRequiresSession(t *testing.T) {
	c := tests.New(t)
	c.Post(brandsURL, nil).AssertRedirect("/login")
	c.Get(brandsURL + "/1/logo").AssertRedirect("/login")
}

func TestBrandWithoutLogo(t *testing.T) {
	c := tests.New(t)
	user := c.Create(factories.User)
	c.ActingAs(&user).Get(brandsURL).AssertProp("brands", []any{})
	c.ActingAs(&user).PostJSON(brandsURL, map[string]any{"name": "HERO", "logo": nil, "description": "", "active": true}).AssertRedirect(brandsURL)
	c.AssertDatabaseHas("marcas", db.Values{"nombre": "HERO", "logo": nil, "descripcion": nil, "activa": true})
	c.ActingAs(&user).Get("/organizacion").AssertProp("totalBrands", 1)
}

func TestBrandPrivateLogoAndDuplicateName(t *testing.T) {
	c := tests.New(t, laraveltest.FakeDisk("local"), laraveltest.FakeDisk("public"))
	user := c.Create(factories.User)
	data := url.Values{"name": {"Marca  Uno"}, "active": {"0"}, "description": {"línea de motos GP"}}
	logo := webtest.FakeImage("logo", "ejemplo.png", 32, 32)
	c.ActingAs(&user).Upload(brandsURL, data, logo).AssertRedirect(brandsURL)
	brand, err := model.Query[models.Brand]().Sole(c.Context())
	if err != nil || brand.Logo == nil || !strings.HasPrefix(*brand.Logo, "organizacion/marcas/logos/") {
		t.Fatalf("logo inválido: %v", err)
	}
	c.AssertDatabaseHas("marcas", db.Values{"nombre": "MARCA UNO", "activa": false, "descripcion": "Línea de motos GP."})
	path := brandsURL + "/" + strconv.FormatInt(brand.ID, 10) + "/logo"
	if brand.UpdatedAt != nil {
		path += "?v=" + strconv.FormatInt(brand.UpdatedAt.UnixMicro(), 10)
	}
	c.ActingAs(&user).Get(brandsURL).AssertProp("brands.0.logo_url", path)
	c.ActingAs(&user).Get(path).AssertOK().AssertHeader("Content-Type", "image/png")
	data.Set("name", "marca uno")
	c.ActingAs(&user).Upload(brandsURL, data, logo).AssertInvalid("name")
	c.AssertDatabaseCount("marcas", 1)
	c.Disk("local").AssertExists(*brand.Logo)
	c.Disk("public").AssertMissing(*brand.Logo)
	for file, err := range storage.Use("local").Files(c.Context(), "organizacion/marcas/logos") {
		if err != nil || file != *brand.Logo {
			t.Fatalf("archivo inesperado: %s, %v", file, err)
		}
	}
}

func TestBrandInvalidInput(t *testing.T) {
	c := tests.New(t, laraveltest.FakeDisk("local"))
	user := c.Create(factories.User)
	for _, name := range []string{"  ", strings.Repeat("a", 101)} {
		c.ActingAs(&user).Post(brandsURL, url.Values{"name": {name}}).AssertInvalid("name")
	}
	data := url.Values{"name": {"Ejemplo"}}
	c.ActingAs(&user).Upload(brandsURL, data, webtest.File{Field: "logo", Name: "imagen.png", Content: []byte("archivo inválido")}).AssertInvalid("logo")
	c.ActingAs(&user).Upload(brandsURL, data, webtest.FakeFile("logo", "foto.png", 2049)).AssertInvalid("logo")
	c.ActingAs(&user).Upload(brandsURL, data, webtest.FakeImage("logo", "logo.png", 500, 501)).AssertInvalid("logo")
	c.AssertDatabaseCount("marcas", 0)
}

package branches_test

import (
	"encoding/base64"
	"net/url"
	"strconv"
	"strings"
	"testing"

	"go.laravel.com/db"
	"go.laravel.com/laraveltest"
	"go.laravel.com/model"
	"go.laravel.com/webtest"

	"app/database/factories"
	"app/modules/organization/models"
	"app/tests"
)

const branchesURL = "/organizacion/sedes"

func TestCreateBranch(t *testing.T) {
	c := tests.New(t)
	c.Post(branchesURL, nil).AssertRedirect("/login")
	user := c.Create(factories.User)
	company := models.Company{LegalName: "GRUPO", NIT: "100"}
	if err := model.Create(c.Context(), &company); err != nil {
		t.Fatal(err)
	}
	c.ActingAs(&user).PostJSON(branchesURL, map[string]any{"company_id": company.ID, "name": "sede cañaveral", "department": "MAGDALENA", "city": "SANTA MARTA", "address": "vía 13", "phone": "", "active": true, "photo": nil}).AssertRedirect(branchesURL)
	c.AssertDatabaseHas("sedes", db.Values{"empresa_id": company.ID, "nombre": "SEDE CAÑAVERAL", "direccion": "VÍA 13", "telefono": nil, "activa": true, "foto": nil})
	c.ActingAs(&user).Get(branchesURL).AssertProp("branches.0.name", "SEDE CAÑAVERAL").AssertProp("companies.0.name", "GRUPO")
	c.ActingAs(&user).Get("/organizacion").AssertProp("totalBranches", 1)
	c.ActingAs(&user).Get("/organizacion/empresas").AssertProp("companies.0.branch_count", 1)
}

const (
	webp16x9  = "UklGRiQAAABXRUJQVlA4IBgAAAAwAQCdASoQAAkAAQAcJaQAA3AA/v4G0AA="
	webp32x18 = "UklGRjIAAABXRUJQVlA4ICYAAADQAgCdASogABIAPlEkj0WjoiEUBAA4BQS0gAAe0dAAAP78+EAAAA=="
	webp9x16  = "UklGRiQAAABXRUJQVlA4IBgAAAAwAQCdASoJABAAAQAcJaQAA3AA/v4G0AA="
	webp16x10 = "UklGRiQAAABXRUJQVlA4IBgAAAAwAQCdASoQAAoAAQAcJaQAA3AA/v4G0AA="
)

func webpPhoto(t *testing.T, encoded string) webtest.File {
	t.Helper()
	content, err := base64.StdEncoding.DecodeString(encoded)
	if err != nil {
		t.Fatal(err)
	}
	return webtest.File{Field: "photo", Name: "sede.webp", Content: content}
}

func TestBranchPhotoAndLocation(t *testing.T) {
	c := tests.New(t, laraveltest.FakeDisk("local"), laraveltest.FakeDisk("public"))
	user := c.Create(factories.User)
	company := models.Company{LegalName: "GRUPO", NIT: "100"}
	if err := model.Create(c.Context(), &company); err != nil {
		t.Fatal(err)
	}
	form := url.Values{"company_id": {"9999"}, "name": {"norte"}, "address": {"calle 4"}, "department": {"MAGDALENA"}, "city": {"BARRANQUILLA"}, "active": {"0"}, "phone": {"123"}}
	c.ActingAs(&user).Post(branchesURL, form).AssertInvalid("company_id")
	form.Set("company_id", strconv.FormatInt(company.ID, 10))
	c.ActingAs(&user).Post(branchesURL, form).AssertInvalid("city")
	form.Set("city", "CIÉNAGA")
	for _, invalid := range []webtest.File{
		webpPhoto(t, webp9x16),
		webpPhoto(t, webp16x10),
		webtest.FakeFile("photo", "grande.webp", 2049),
		webtest.FakeImage("photo", "original.png", 160, 90),
		// 1921 × 1
		webpPhoto(t, "UklGRmwAAABXRUJQVlA4IGAAAACwCQCdASqBBwEAPlEokkcjoqGhIEgAcAoJaW7hdgEbQBPa9FXCDIIaqk122i4QZBDVUmu20XCDIIaqk122i4QZBDVUmu20XCDIIaqk122i4QZBDVUfgAD+/9SjAAAAAAA="),
		{Field: "photo", Name: "foto.jpg", Content: []byte("invalid")},
	} {
		c.ActingAs(&user).Upload(branchesURL, form, invalid).AssertInvalid("photo")
	}
	c.AssertDatabaseCount("sedes", 0)
	c.ActingAs(&user).Upload(branchesURL, form, webpPhoto(t, webp16x9)).AssertRedirect(branchesURL)
	branch, err := model.Query[models.Branch]().Sole(c.Context())
	if err != nil || branch.Photo == nil || !strings.HasSuffix(*branch.Photo, ".webp") {
		t.Fatalf("Falta la foto: %v", err)
	}
	c.AssertDatabaseHas("sedes", db.Values{"activa": false, "telefono": "123", "ciudad": "CIÉNAGA"})
	c.Disk("local").AssertExists(*branch.Photo)
	c.Disk("public").AssertMissing(*branch.Photo)
}

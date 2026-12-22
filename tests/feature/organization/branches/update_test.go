package branches_test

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

	"app/database/factories"
	"app/modules/organization/models"
	"app/tests"
)

func TestUpdateBranch(t *testing.T) {
	c := tests.New(t)
	user := c.Create(factories.User)
	first := models.Company{LegalName: "UNO", NIT: "1"}
	second := models.Company{LegalName: "DOS", NIT: "2"}
	for _, company := range []*models.Company{&first, &second} {
		if err := model.Create(c.Context(), company); err != nil {
			t.Fatal(err)
		}
	}
	branch := models.Branch{CompanyID: first.ID, Name: "CENTRO", Department: "MAGDALENA", City: "SANTA MARTA", Address: "CALLE 1", Phone: new("123")}
	if err := model.Create(c.Context(), &branch); err != nil {
		t.Fatal(err)
	}
	path := branchesURL + "/" + strconv.FormatInt(branch.ID, 10)
	c.Put(path, nil).AssertRedirect("/login")
	c.Get(path + "/foto").AssertRedirect("/login")
	c.ActingAs(&user).Get(path + "/foto").AssertNotFound()
	c.ActingAs(&user).Put(branchesURL+"/999999", nil).AssertNotFound()
	form := map[string]any{"company_id": second.ID, "name": "sede sur", "department": "ATLÁNTICO", "city": "CIÉNAGA", "address": "vía 20", "phone": "", "active": false, "photo": nil, "remove_photo": false}
	c.ActingAs(&user).PutJSON(path, form).AssertInvalid("city")
	c.AssertDatabaseHas("sedes", db.Values{"id": branch.ID, "nombre": "CENTRO", "empresa_id": first.ID})
	form["city"] = "BARRANQUILLA"
	c.ActingAs(&user).PutJSON(path, form).AssertRedirect(branchesURL)
	c.AssertDatabaseHas("sedes", db.Values{"id": branch.ID, "empresa_id": second.ID, "nombre": "SEDE SUR", "departamento": "ATLÁNTICO", "ciudad": "BARRANQUILLA", "direccion": "VÍA 20", "telefono": nil, "activa": false})
	c.AssertDatabaseCount("sedes", 1)
}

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

func TestUpdateBranchPhoto(t *testing.T) {
	c := tests.New(t, laraveltest.FakeDisk("local"))
	user := c.Create(factories.User)
	company := models.Company{LegalName: "GRUPO", NIT: "123"}
	if err := model.Create(c.Context(), &company); err != nil {
		t.Fatal(err)
	}
	form := url.Values{"company_id": {strconv.FormatInt(company.ID, 10)}, "name": {"centro"}, "address": {"calle 1"}, "department": {"MAGDALENA"}, "city": {"SANTA MARTA"}}
	c.ActingAs(&user).Upload(branchesURL, form, webpPhoto(t, webp16x9)).AssertRedirect(branchesURL)
	branch, err := model.Query[models.Branch]().Sole(c.Context())
	if err != nil || branch.Photo == nil {
		t.Fatalf("foto inicial: %v", err)
	}
	path := branchesURL + "/" + strconv.FormatInt(branch.ID, 10)
	c.ActingAs(&user).Get(branchesURL).AssertProp("branches.0.photo_url", path+"/foto").AssertPropMissing("branches.0.photo")
	c.ActingAs(&user).Get(path+"/foto").AssertOK().AssertHeader("Content-Type", "image/webp")
	form.Set("name", "norte")
	c.ActingAs(&user).Put(path, form).AssertRedirect(branchesURL)
	c.ActingAs(&user).Do(updateWithPhoto(t, path, form, []byte("invalid"))).AssertInvalid("photo")
	c.ActingAs(&user).Do(updateWithPhoto(t, path, form, webpPhoto(t, webp16x10).Content)).AssertInvalid("photo")
	c.AssertDatabaseHas("sedes", db.Values{"id": branch.ID, "foto": *branch.Photo, "nombre": "NORTE"})
	c.Disk("local").AssertExists(*branch.Photo)
	c.ActingAs(&user).Do(updateWithPhoto(t, path, form, webpPhoto(t, webp32x18).Content)).AssertRedirect(branchesURL)
	updated, err := model.Find[models.Branch](c.Context(), branch.ID)
	if err != nil || updated.Photo == nil || *updated.Photo == *branch.Photo {
		t.Fatalf("foto de reemplazo: %v", err)
	}
	c.Disk("local").AssertExists(*updated.Photo)
	c.Disk("local").AssertMissing(*branch.Photo)
	form.Set("remove_photo", "1")
	c.ActingAs(&user).Put(path, form).AssertRedirect(branchesURL)
	c.AssertDatabaseHas("sedes", db.Values{"id": branch.ID, "foto": nil})
	c.Disk("local").AssertMissing(*updated.Photo)
	c.ActingAs(&user).Get(path + "/foto").AssertNotFound()
}

package branchsettings_test

import (
	"strconv"
	"testing"

	"go.laravel.com/db"
	"go.laravel.com/model"

	"app/database/factories"
	"app/modules/organization/models"
	"app/tests"
)

func TestSettings(t *testing.T) {
	c := tests.New(t)
	ctx := c.Context()
	user := c.Create(factories.User)
	company := models.Company{LegalName: "GRUPO", NIT: "900"}
	if err := model.Create(ctx, &company); err != nil {
		t.Fatal(err)
	}
	branch := models.Branch{CompanyID: company.ID, Name: "CENTRO", Department: "MAGDALENA", City: "SANTA MARTA", Address: "CALLE 1"}
	if err := model.Create(ctx, &branch); err != nil {
		t.Fatal(err)
	}
	area := models.Area{Name: "POSVENTA"}
	brand := models.Brand{Name: "HERO"}
	if err := model.Create(ctx, &area); err != nil {
		t.Fatal(err)
	}
	if err := model.Create(ctx, &brand); err != nil {
		t.Fatal(err)
	}
	path := "/organizacion/sedes/" + strconv.FormatInt(branch.ID, 10) + "/configuracion"
	c.Get(path).AssertRedirect("/login")
	c.Patch(path, nil).AssertRedirect("/login")
	c.ActingAs(&user).Get(path).AssertOK().AssertInertia("organization/branches/Show").
		AssertProp("settings.areas.0.selected", false).AssertProp("settings.brands.0.name", "HERO")
	selected := map[string]any{"areas": []int64{area.ID}, "brands": []int64{brand.ID}}
	empty := map[string]any{"areas": []int64{}, "brands": []int64{}}
	c.ActingAs(&user).PatchJSON(path, selected).AssertRedirect(path)
	c.ActingAs(&user).Get(path).AssertProp("settings.areas.0.selected", true).AssertProp("settings.brands.0.selected", true)
	c.ActingAs(&user).PatchJSON(path, map[string]any{"areas": []int64{}, "brands": []int64{brand.ID + 999}}).AssertInvalid("brands")
	c.AssertDatabaseHas("sede_area", db.Values{"sede_id": branch.ID, "area_id": area.ID, "activo": true})
	c.ActingAs(&user).PatchJSON(path, map[string]any{"areas": []int64{area.ID, area.ID}, "brands": []int64{}}).AssertInvalid("areas")
	c.ActingAs(&user).PatchJSON(path, empty).AssertRedirect(path)
	c.AssertDatabaseHas("sede_area", db.Values{"sede_id": branch.ID, "activo": false})
	c.AssertDatabaseHas("sede_marca", db.Values{"sede_id": branch.ID, "activo": false})
	c.ActingAs(&user).PatchJSON(path, selected).AssertRedirect(path)
	c.AssertDatabaseCount("sede_area", 1)
	c.AssertDatabaseCount("sede_marca", 1)
	if err := model.Update(ctx, &area, db.Values{"activo": false}); err != nil {
		t.Fatal(err)
	}
	c.ActingAs(&user).PatchJSON(path, selected).AssertInvalid("areas")
	c.ActingAs(&user).PatchJSON(path, empty).AssertRedirect(path)
	c.ActingAs(&user).Get(path).AssertProp("settings.areas.0.active", false).AssertProp("settings.areas.0.selected", true)
	c.AssertDatabaseHas("sede_marca", db.Values{"sede_id": branch.ID, "activo": false})
}

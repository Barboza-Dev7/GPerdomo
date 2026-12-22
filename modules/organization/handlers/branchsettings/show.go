package branchsettings

import (
	"go.laravel.com/db"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/modules/organization/handlers/branches"
	"app/modules/organization/models"
)

func Show(r *web.Request) *web.Response {
	branch, err := model.FromRoute[models.Branch](r)
	if err != nil {
		return web.Fail(err)
	}
	areas, err := db.Select[branches.SettingOption](r, `
        SELECT a.id, a.nombre AS name, a.activo AS active, sa.id IS NOT NULL AS selected
        FROM areas a LEFT JOIN sede_area sa ON sa.area_id = a.id AND sa.sede_id = ? AND sa.activo
        WHERE a.activo OR sa.id IS NOT NULL ORDER BY a.nombre`, branch.ID)
	if err != nil {
		return web.Fail(err)
	}
	brands, err := db.Select[branches.SettingOption](r, `
        SELECT m.id, m.nombre AS name, m.activa AS active, sm.id IS NOT NULL AS selected
        FROM marcas m LEFT JOIN sede_marca sm ON sm.marca_id = m.id AND sm.sede_id = ? AND sm.activo
        WHERE m.activa OR sm.id IS NOT NULL ORDER BY m.nombre`, branch.ID)
	if err != nil {
		return web.Fail(err)
	}
	return branches.RenderDetail(r, branch, &branches.Settings{Areas: areas, Brands: brands})
}

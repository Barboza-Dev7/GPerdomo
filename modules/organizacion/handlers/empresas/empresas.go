package empresas

import (
	"strconv"

	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/modules/organizacion/models"
)

func Index(r *web.Request) *web.Response {
	empresas, err := model.Query[models.Empresa]().OrderBy("razon_social").Get(r)
	if err != nil {
		return web.Fail(err)
	}
	rows := make([]inertia.Props, 0, len(empresas))
	for _, empresa := range empresas {
		row := inertia.Props{
			"id":               empresa.ID,
			"razon_social":     empresa.RazonSocial,
			"nombre_comercial": empresa.NombreComercial,
			"nit":              empresa.NIT,
			"activa":           empresa.Activa,
		}
		if empresa.Logo != nil {
			url := "/organizacion/empresas/" + strconv.FormatInt(empresa.ID, 10) + "/logo"
			if empresa.UpdatedAt != nil {
				url += "?v=" + strconv.FormatInt(empresa.UpdatedAt.UnixMicro(), 10)
			}
			row["logo_url"] = url
		}
		rows = append(rows, row)
	}
	return inertia.Render("organizacion/empresas/Index", inertia.Props{"empresas": rows})
}

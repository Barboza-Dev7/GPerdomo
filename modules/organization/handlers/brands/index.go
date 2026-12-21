package brands

import (
	"strconv"

	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/modules/organization/models"
)

func Index(r *web.Request) *web.Response {
	brands, err := model.Query[models.Brand]().OrderBy("nombre").Get(r)
	if err != nil {
		return web.Fail(err)
	}
	rows := make([]inertia.Props, 0, len(brands))
	for _, brand := range brands {
		row := inertia.Props{
			"id":          brand.ID,
			"name":        brand.Name,
			"description": brand.Description,
			"active":      brand.Active,
		}
		if brand.Logo != nil {
			url := "/organizacion/marcas/" + strconv.FormatInt(brand.ID, 10) + "/logo"
			if brand.UpdatedAt != nil {
				url += "?v=" + strconv.FormatInt(brand.UpdatedAt.UnixMicro(), 10)
			}
			row["logo_url"] = url
		}
		rows = append(rows, row)
	}
	return inertia.Render("organization/brands/Index", inertia.Props{"brands": rows})
}

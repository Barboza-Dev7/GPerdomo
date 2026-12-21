package organizacion

import (
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/modules/organizacion/models"
)

func Index(r *web.Request) *web.Response {
	total, err := model.Query[models.Empresa]().Count(r)
	if err != nil {
		return web.Fail(err)
	}
	return inertia.Render("organizacion/Index", inertia.Props{"totalEmpresas": total})
}

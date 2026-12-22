package areas

import (
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/modules/organization/models"
)

func Index(r *web.Request) *web.Response {
	areas, err := model.Query[models.Area]().
		WithWhere("departments", func(q *model.Builder[models.Department]) *model.Builder[models.Department] {
			return q.OrderBy("nombre")
		}).
		OrderBy("nombre").Get(r)
	if err != nil {
		return web.Fail(err)
	}
	if areas == nil {
		areas = []models.Area{}
	}
	return inertia.Render("organization/areas/Index", inertia.Props{"areas": areas})
}

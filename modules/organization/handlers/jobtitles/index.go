package jobtitles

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
	titles, err := model.Query[models.JobTitle]().OrderBy("nombre").OrderBy("id").Get(r)
	if err != nil {
		return web.Fail(err)
	}
	if titles == nil {
		titles = []models.JobTitle{}
	}
	return inertia.Render("organization/jobtitles/Index", inertia.Props{"areas": areas, "jobTitles": titles})
}

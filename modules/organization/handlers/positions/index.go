package positions

import (
	"go.laravel.com/inertia"
	"go.laravel.com/web"

	"app/modules/organization/services/positions"
)

func Index(r *web.Request) *web.Response {
	catalog, err := positions.Load(r)
	if err != nil {
		return web.Fail(err)
	}
	return inertia.Render("organization/positions/Index", inertia.Props{"catalog": catalog})
}

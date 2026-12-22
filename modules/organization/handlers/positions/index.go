package positions

import (
	"go.laravel.com/inertia"
	"go.laravel.com/web"

	"app/modules/organization/services/employees"
	"app/modules/organization/services/positions"
)

func Index(r *web.Request) *web.Response {
	catalog, err := positions.WithReservations(r)
	if err != nil {
		return web.Fail(err)
	}
	extra, err := employees.List(r)
	if err != nil {
		return web.Fail(err)
	}
	return inertia.Render("organization/positions/Index", inertia.Props{"employees": extra, "catalog": catalog})
}

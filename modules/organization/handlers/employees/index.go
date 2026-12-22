package employees

import (
	"go.laravel.com/inertia"
	"go.laravel.com/web"

	"app/modules/organization/services/employees"
	"app/modules/organization/services/positions"
)

func Index(r *web.Request) *web.Response {
	rows, err := employees.List(r)
	if err != nil {
		return web.Fail(err)
	}
	catalog, err := positions.Load(r)
	if err != nil {
		return web.Fail(err)
	}
	return inertia.Render("organization/employees/Index", inertia.Props{"catalog": catalog, "employees": rows})
}

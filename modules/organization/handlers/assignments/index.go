package assignments

import (
	"go.laravel.com/inertia"
	"go.laravel.com/web"

	"app/modules/organization/services/employees"
)

func Index(r *web.Request) *web.Response {
	rows, err := employees.List(r)
	if err != nil {
		return web.Fail(err)
	}
	return inertia.Render("organization/assignments/Index", inertia.Props{"employees": rows})
}

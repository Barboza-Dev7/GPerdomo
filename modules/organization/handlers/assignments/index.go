package assignments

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
	extra, err := positions.Load(r)
	if err != nil {
		return web.Fail(err)
	}
	var filters struct {
		Company int64 `json:"empresa"`
	}
	if err := r.QueryInto(&filters); err != nil {
		return web.Fail(err)
	}
	return inertia.Render("organization/assignments/Index", inertia.Props{"company": filters.Company, "catalog": extra, "employees": rows})
}

package employeeassignments

import (
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/modules/organization/models"
	"app/modules/organization/services/employees"
)

func Index(r *web.Request) *web.Response {
	employee, err := model.FromRoute[models.Employee](r)
	if err != nil {
		return web.Fail(err)
	}
	return inertia.Render("organization/assignments/History", inertia.Props{"employee": employees.RowFor(employee)})
}

package employees

import (
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/modules/organization/models"
	requests "app/modules/organization/requests/employees"
	"app/modules/organization/services/employees"
)

func Update(r *web.Request) *web.Response {
	employee, err := model.FromRoute[models.Employee](r)
	if err != nil {
		return web.Fail(err)
	}
	var form requests.Save
	if invalid := validate(r, &form); invalid != nil {
		return invalid
	}
	return saveResponse(employees.Update(r, &employee, form))
}

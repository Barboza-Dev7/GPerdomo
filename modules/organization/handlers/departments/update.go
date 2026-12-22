package departments

import (
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/modules/organization/models"
	requests "app/modules/organization/requests/departments"
	"app/modules/organization/services/departments"
)

func Update(r *web.Request) *web.Response {
	area, err := model.FromRoute[models.Area](r)
	if err != nil {
		return web.Fail(err)
	}
	department, err := model.Related[models.Department](&area).FromRoute(r)
	if err != nil {
		return web.Fail(err)
	}
	var form requests.Save
	if err := form.Validate(r); err != nil {
		return web.Fail(err)
	}
	return saveResponse(departments.Update(r, &department, form))
}

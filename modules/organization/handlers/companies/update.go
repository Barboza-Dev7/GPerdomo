package companies

import (
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/modules/organization/models"
	requests "app/modules/organization/requests/companies"
	companies "app/modules/organization/services/companies"
)

func Update(r *web.Request) *web.Response {
	company, err := model.FromRoute[models.Company](r)
	if err != nil {
		return web.Fail(err)
	}
	var form requests.Save
	if err := form.Validate(r, &company); err != nil {
		return web.Fail(err)
	}
	return saveResponse(companies.Update(r, &company, form))
}

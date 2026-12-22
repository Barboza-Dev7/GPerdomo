package jobtitles

import (
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/modules/organization/models"
	requests "app/modules/organization/requests/jobtitles"
	"app/modules/organization/services/jobtitles"
)

func Update(r *web.Request) *web.Response {
	jobTitle, err := model.FromRoute[models.JobTitle](r)
	if err != nil {
		return web.Fail(err)
	}
	var form requests.Save
	if err := form.Validate(r); err != nil {
		return web.Fail(err)
	}
	return saveResponse(jobtitles.Update(r, &jobTitle, form))
}

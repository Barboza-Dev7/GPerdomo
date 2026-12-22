package areas

import (
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/modules/organization/models"
	requests "app/modules/organization/requests/areas"
	"app/modules/organization/services/areas"
)

func Update(r *web.Request) *web.Response {
	area, err := model.FromRoute[models.Area](r)
	if err != nil {
		return web.Fail(err)
	}
	var form requests.Save
	if err := form.Validate(r); err != nil {
		return web.Fail(err)
	}
	return saveResponse(areas.Update(r, &area, form))
}

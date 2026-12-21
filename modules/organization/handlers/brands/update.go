package brands

import (
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/modules/organization/models"
	requests "app/modules/organization/requests/brands"
	brands "app/modules/organization/services/brands"
)

func Update(r *web.Request) *web.Response {
	brand, err := model.FromRoute[models.Brand](r)
	if err != nil {
		return web.Fail(err)
	}
	var form requests.Save
	if err := form.Validate(r); err != nil {
		return web.Fail(err)
	}
	return saveResponse(brands.Update(r, &brand, form))
}

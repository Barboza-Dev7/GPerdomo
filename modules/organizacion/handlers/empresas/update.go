package empresas

import (
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/modules/organizacion/models"
	requests "app/modules/organizacion/requests/empresas"
	empresas "app/modules/organizacion/services/empresas"
)

func Update(r *web.Request) *web.Response {
	empresa, err := model.FromRoute[models.Empresa](r)
	if err != nil {
		return web.Fail(err)
	}
	var form requests.Save
	if err := form.Validate(r, &empresa); err != nil {
		return web.Fail(err)
	}
	return saveResponse(empresas.Update(r, &empresa, form))
}

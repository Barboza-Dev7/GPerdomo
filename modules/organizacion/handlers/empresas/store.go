package empresas

import (
	"go.laravel.com/db"
	"go.laravel.com/web"

	requests "app/modules/organizacion/requests/empresas"
	empresas "app/modules/organizacion/services/empresas"
)

func Store(r *web.Request) *web.Response {
	var form requests.Save
	if err := form.Validate(r, nil); err != nil {
		return web.Fail(err)
	}
	return saveResponse(empresas.Create(r, form))
}

func saveResponse(err error) *web.Response {
	if err != nil {
		if db.IsUniqueViolation(err) {
			return web.Invalid("nit", requests.DuplicateNIT)
		}
		return web.Fail(err)
	}
	return web.RedirectRoute("organizacion.empresas.index")
}

package branches

import (
	"go.laravel.com/web"

	requests "app/modules/organization/requests/branches"
	"app/modules/organization/services/branches"
	"app/resources/data"
)

func Store(r *web.Request) *web.Response {
	var form requests.Save
	if invalid := validate(r, &form); invalid != nil {
		return invalid
	}
	if err := branches.Create(r, form); err != nil {
		return web.Fail(err)
	}
	return web.RedirectRoute("organization.branches.index")
}

func validate(r *web.Request, form *requests.Save) *web.Response {
	if err := form.Validate(r); err != nil {
		return web.Fail(err)
	}
	if !data.HasCity(form.Department, form.City) {
		return web.Invalid("city", "Selecciona una ciudad del departamento indicado.")
	}
	if !form.ValidPhoto() {
		return web.Invalid("photo", "Usa una foto válida de hasta 40 megapíxeles.")
	}
	return nil
}

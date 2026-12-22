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
		return web.Invalid("photo", "La foto optimizada debe ser un WebP válido de hasta 1920 px en su lado más largo.")
	}
	return nil
}

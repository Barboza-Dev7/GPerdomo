package brands

import (
	"go.laravel.com/db"
	"go.laravel.com/web"

	requests "app/modules/organization/requests/brands"
	brands "app/modules/organization/services/brands"
)

func Store(r *web.Request) *web.Response {
	var form requests.Save
	if err := form.Validate(r); err != nil {
		return web.Fail(err)
	}
	return saveResponse(brands.Create(r, form))
}

func saveResponse(err error) *web.Response {
	if err != nil {
		if db.IsUniqueViolation(err) {
			return web.Invalid("name", "Ya existe una marca con este nombre.")
		}
		return web.Fail(err)
	}
	return web.RedirectRoute("organization.brands.index")
}

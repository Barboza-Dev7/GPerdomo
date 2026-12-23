package areas

import (
	"errors"

	"go.laravel.com/db"
	"go.laravel.com/web"

	requests "app/modules/organization/requests/areas"
	"app/modules/organization/services/areas"
	"app/modules/organization/services/positions"
)

func Store(r *web.Request) *web.Response {
	var form requests.Save
	if err := form.Validate(r); err != nil {
		return web.Fail(err)
	}
	return saveResponse(areas.Create(r, form))
}

func saveResponse(err error) *web.Response {
	if errors.Is(err, positions.ErrInUse) {
		return web.Invalid("active", err.Error())
	}
	if err != nil {
		if db.IsUniqueViolation(err) {
			return web.Invalid("name", "Ya existe un área con este nombre.")
		}
		return web.Fail(err)
	}
	return web.RedirectRoute("organization.areas.index")
}

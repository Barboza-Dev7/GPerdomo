package jobtitles

import (
	"errors"

	"go.laravel.com/db"
	"go.laravel.com/web"

	requests "app/modules/organization/requests/jobtitles"
	"app/modules/organization/services/jobtitles"
	"app/modules/organization/services/positions"
)

func Store(r *web.Request) *web.Response {
	var form requests.Save
	if err := form.Validate(r); err != nil {
		return web.Fail(err)
	}
	return saveResponse(jobtitles.Create(r, form))
}

func saveResponse(err error) *web.Response {
	if errors.Is(err, positions.ErrInUse) {
		return web.Invalid("active", err.Error())
	}
	if err != nil {
		if db.IsUniqueViolation(err) {
			return web.Invalid("name", "Ya existe un cargo con este nombre en esta área y departamento.")
		}
		return web.Fail(err)
	}
	return web.RedirectRoute("organization.jobtitles.index")
}

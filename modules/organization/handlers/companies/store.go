package companies

import (
	"errors"

	"go.laravel.com/db"
	"go.laravel.com/web"

	requests "app/modules/organization/requests/companies"
	companies "app/modules/organization/services/companies"
	"app/modules/organization/services/positions"
)

func Store(r *web.Request) *web.Response {
	var form requests.Save
	if err := form.Validate(r, nil); err != nil {
		return web.Fail(err)
	}
	return saveResponse(companies.Create(r, form))
}

func saveResponse(err error) *web.Response {
	if errors.Is(err, positions.ErrInUse) {
		return web.Invalid("active", err.Error())
	}
	if err != nil {
		if db.IsUniqueViolation(err) {
			return web.Invalid("nit", requests.DuplicateNIT)
		}
		return web.Fail(err)
	}
	return web.RedirectRoute("organization.companies.index")
}

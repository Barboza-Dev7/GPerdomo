package departments

import (
	"errors"

	"go.laravel.com/db"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/modules/organization/models"
	requests "app/modules/organization/requests/departments"
	"app/modules/organization/services/departments"
	"app/modules/organization/services/positions"
)

func Store(r *web.Request) *web.Response {
	area, err := model.FromRoute[models.Area](r)
	if err != nil {
		return web.Fail(err)
	}
	var form requests.Save
	if err := form.Validate(r); err != nil {
		return web.Fail(err)
	}
	return saveResponse(departments.Create(r, area.ID, form))
}

func saveResponse(err error) *web.Response {
	if errors.Is(err, positions.ErrInUse) {
		return web.Invalid("active", err.Error())
	}
	if err != nil {
		if db.IsUniqueViolation(err) {
			return web.Invalid("name", "Ya existe un departamento con este nombre en esta área.")
		}
		return web.Fail(err)
	}
	return web.RedirectRoute("organization.areas.index")
}

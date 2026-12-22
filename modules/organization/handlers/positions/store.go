package positions

import (
	"errors"

	"go.laravel.com/db"
	"go.laravel.com/web"

	"app/models"
	requests "app/modules/organization/requests/positions"
	"app/modules/organization/services/positions"
)

func Store(r *web.Request) *web.Response { return save(r, 0) }

func save(r *web.Request, id int64) *web.Response {
	var f requests.Save
	if err := f.Validate(r); err != nil {
		return web.Fail(err)
	}
	err := positions.Save(r, id, models.CurrentUser(r).ID, f)
	var invalid positions.Invalid
	switch {
	case errors.As(err, &invalid):
		return web.Invalid(invalid.Field, invalid.Message)
	case db.IsUniqueViolation(err):
		return web.Invalid("name", "Ya existe un puesto con ese nombre en la misma empresa y sede base.")
	case err != nil:
		return web.Fail(err)
	}
	return web.RedirectRoute("organization.positions.index")
}

package employeeassignments

import (
	"errors"

	"go.laravel.com/web"

	"app/models"
	requests "app/modules/organization/requests/assignments"
	"app/modules/organization/services/assignments"
)

func Store(action string) func(*web.Request) *web.Response {
	return func(r *web.Request) *web.Response {
		employee, err := r.PathInt("employee")
		if err != nil {
			return web.Fail(err)
		}
		var id int64
		if r.PathValue("record") != "" {
			id, err = r.PathInt("record")
			if err != nil {
				return web.Fail(err)
			}
		}
		var f requests.Save
		if err := f.Validate(r); err != nil {
			return web.Fail(err)
		}
		change := assignments.Change{Save: f, Employee: employee, Author: models.CurrentUser(r).ID, ID: id, Action: action}
		err = change.Apply(r)
		var invalid assignments.Invalid
		var state interface{ SQLState() string }
		switch {
		case errors.As(err, &invalid):
			return web.Invalid("start", invalid.Error())
		case errors.As(err, &state) && state.SQLState() == "23P01":
			return web.Invalid("start", "El periodo se cruza con otra reserva, principal o movimiento. Revisa las fechas.")
		case err != nil:
			return web.Fail(err)
		}
		return web.Back()
	}
}

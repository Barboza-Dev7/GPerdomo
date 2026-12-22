package employees

import (
	"go.laravel.com/db"
	"go.laravel.com/web"

	requests "app/modules/organization/requests/employees"
	"app/modules/organization/services/employees"
)

func Store(r *web.Request) *web.Response {
	var form requests.Save
	if invalid := validate(r, &form); invalid != nil {
		return invalid
	}
	return saveResponse(employees.Create(r, form))
}

func validate(r *web.Request, form *requests.Save) *web.Response {
	if err := form.Validate(r); err != nil {
		return web.Fail(err)
	}
	if message := form.PhotoError(); message != "" {
		return web.Invalid("photo", message)
	}
	return nil
}

func saveResponse(err error) *web.Response {
	if err != nil {
		if err == employees.ErrEmployment {
			return web.Invalid("active", err.Error())
		}
		if db.IsUniqueViolation(err) {
			return web.Invalid("document_number", "Ya existe un empleado con ese tipo y número de documento.")
		}
		return web.Fail(err)
	}
	return web.RedirectRoute("organization.employees.index")
}

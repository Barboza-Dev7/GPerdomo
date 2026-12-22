package branchsettings

import (
	"errors"

	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/modules/organization/models"
	requests "app/modules/organization/requests/branchsettings"
	"app/modules/organization/services/branchsettings"
)

func Update(r *web.Request) *web.Response {
	branch, err := model.FromRoute[models.Branch](r)
	if err != nil {
		return web.Fail(err)
	}
	var form requests.Save
	if err := form.Validate(r); err != nil {
		return web.Fail(err)
	}
	if !requests.ValidIDs(form.Areas) {
		return web.Invalid("areas", "Revisa las áreas seleccionadas.")
	}
	if !requests.ValidIDs(form.Brands) {
		return web.Invalid("brands", "Revisa las marcas seleccionadas.")
	}
	err = branchsettings.Update(r, branch.ID, form)
	switch {
	case errors.Is(err, branchsettings.ErrAreas):
		return web.Invalid("areas", "Selecciona únicamente áreas activas del catálogo.")
	case errors.Is(err, branchsettings.ErrBrands):
		return web.Invalid("brands", "Selecciona únicamente marcas activas del catálogo.")
	case err != nil:
		return web.Fail(err)
	}
	return web.RedirectRoute("organization.branchsettings.show", &branch)
}

package branches

import (
	"errors"

	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/modules/organization/models"
	requests "app/modules/organization/requests/branches"
	"app/modules/organization/services/branches"
	"app/modules/organization/services/positions"
)

func Update(r *web.Request) *web.Response {
	branch, err := model.FromRoute[models.Branch](r)
	if err != nil {
		return web.Fail(err)
	}
	var form requests.Save
	if invalid := validate(r, &form); invalid != nil {
		return invalid
	}
	if err := branches.Update(r, &branch, form); err != nil {
		if errors.Is(err, positions.ErrInUse) {
			return web.Invalid("active", err.Error())
		}
		return web.Fail(err)
	}
	if form.ReturnToDetail {
		return web.RedirectRoute("organization.branches.show", &branch)
	}
	return web.RedirectRoute("organization.branches.index")
}

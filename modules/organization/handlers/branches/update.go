package branches

import (
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/modules/organization/models"
	requests "app/modules/organization/requests/branches"
	"app/modules/organization/services/branches"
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
		return web.Fail(err)
	}
	if form.ReturnToDetail {
		return web.RedirectRoute("organization.branches.show", &branch)
	}
	return web.RedirectRoute("organization.branches.index")
}

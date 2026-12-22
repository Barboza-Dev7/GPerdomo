package photos

import (
	"net/http"

	"go.laravel.com/model"
	"go.laravel.com/storage"
	"go.laravel.com/web"

	"app/modules/organization/models"
)

func Show(r *web.Request) *web.Response {
	branch, err := model.FromRoute[models.Branch](r)
	if err != nil {
		return web.Fail(err)
	}
	if branch.Photo == nil {
		return web.Abort(http.StatusNotFound)
	}
	return web.DiskFile(storage.Use("local"), *branch.Photo).WithHeader("Cache-Control", "private, no-store").WithHeader("X-Content-Type-Options", "nosniff")
}

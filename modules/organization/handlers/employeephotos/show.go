package employeephotos

import (
	"net/http"

	"go.laravel.com/model"
	"go.laravel.com/storage"
	"go.laravel.com/web"

	"app/modules/organization/models"
)

func Show(r *web.Request) *web.Response {
	employee, err := model.FromRoute[models.Employee](r)
	if err != nil {
		return web.Fail(err)
	}
	if employee.Photo == nil {
		return web.Abort(http.StatusNotFound)
	}
	return web.DiskFile(storage.Use("local"), *employee.Photo).WithHeader("Cache-Control", "private, no-store").WithHeader("X-Content-Type-Options", "nosniff")
}

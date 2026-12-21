package logos

import (
	"net/http"
	"strconv"

	"go.laravel.com/model"
	"go.laravel.com/storage"
	"go.laravel.com/web"

	"app/modules/organizacion/models"
)

func Show(r *web.Request) *web.Response {
	id, err := strconv.ParseInt(r.PathValue("empresa"), 10, 64)
	if err != nil || id < 1 {
		return web.Abort(http.StatusNotFound)
	}
	empresa, err := model.Find[models.Empresa](r, id)
	if err != nil {
		return web.Fail(err)
	}
	if empresa.Logo == nil {
		return web.Abort(http.StatusNotFound)
	}
	return web.DiskFile(storage.Use("local"), *empresa.Logo).WithHeader("Cache-Control", "private, no-store").WithHeader("X-Content-Type-Options", "nosniff")
}

package logos

import (
	"net/http"

	"go.laravel.com/model"
	"go.laravel.com/storage"
	"go.laravel.com/web"

	"app/modules/organization/models"
)

func ShowCompany(r *web.Request) *web.Response {
	company, err := model.FromRoute[models.Company](r)
	if err != nil {
		return web.Fail(err)
	}
	return privateLogo(company.Logo)
}

func ShowBrand(r *web.Request) *web.Response {
	brand, err := model.FromRoute[models.Brand](r)
	if err != nil {
		return web.Fail(err)
	}
	return privateLogo(brand.Logo)
}

func privateLogo(path *string) *web.Response {
	if path == nil {
		return web.Abort(http.StatusNotFound)
	}
	return web.DiskFile(storage.Use("local"), *path).WithHeader("Cache-Control", "private, no-store").WithHeader("X-Content-Type-Options", "nosniff")
}

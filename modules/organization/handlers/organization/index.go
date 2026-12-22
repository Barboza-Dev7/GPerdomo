package organization

import (
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/modules/organization/models"
)

func Index(r *web.Request) *web.Response {
	total, err := model.Query[models.Company]().Count(r)
	if err != nil {
		return web.Fail(err)
	}
	brands, err := model.Query[models.Brand]().Count(r)
	if err != nil {
		return web.Fail(err)
	}
	branches, err := model.Query[models.Branch]().Count(r)
	if err != nil {
		return web.Fail(err)
	}
	employees, err := model.Query[models.Employee]().Count(r)
	if err != nil {
		return web.Fail(err)
	}
	return inertia.Render("organization/Index", inertia.Props{
		"totalEmployees": employees,
		"totalBranches":  branches,
		"totalCompanies": total,
		"totalBrands":    brands,
	})
}

package routes

import (
	"go.laravel.com/auth"
	"go.laravel.com/config"
	"go.laravel.com/routing"

	"app/modules/organization/handlers/areas"
	"app/modules/organization/handlers/branches"
	"app/modules/organization/handlers/brands"
	"app/modules/organization/handlers/companies"
	"app/modules/organization/handlers/departments"
	"app/modules/organization/handlers/logos"
	"app/modules/organization/handlers/organization"
	"app/modules/organization/handlers/photos"
)

func Web(route *routing.Router, cfg *config.Config) {
	route.Middleware(auth.Authenticate{}).Group(func(route *routing.Router) {
		route.Get("/organizacion", organization.Index).Name("organization.index")
		route.Get("/organizacion/areas-y-departamentos", areas.Index).Name("organization.areas.index")
		route.Post("/organizacion/areas", areas.Store).Name("organization.areas.store")
		route.Put("/organizacion/areas/{area}", areas.Update).Name("organization.areas.update")
		route.Post("/organizacion/areas/{area}/departamentos", departments.Store).Name("organization.departments.store")
		route.Put("/organizacion/areas/{area}/departamentos/{department}", departments.Update).Name("organization.departments.update")
		route.Get("/organizacion/sedes", branches.Index).Name("organization.branches.index")
		route.Post("/organizacion/sedes", branches.Store).Name("organization.branches.store")
		route.Put("/organizacion/sedes/{branch}", branches.Update).Name("organization.branches.update")
		route.Get("/organizacion/sedes/{branch}/foto", photos.Show).Name("organization.branches.photo")
		route.Get("/organizacion/marcas", brands.Index).Name("organization.brands.index")
		route.Post("/organizacion/marcas", brands.Store).Name("organization.brands.store")
		route.Put("/organizacion/marcas/{brand}", brands.Update).Name("organization.brands.update")
		route.Get("/organizacion/marcas/{brand}/logo", logos.ShowBrand).Name("organization.brands.logo")
		route.Get("/organizacion/empresas", companies.Index).Name("organization.companies.index")
		route.Post("/organizacion/empresas", companies.Store).Name("organization.companies.store")
		route.Put("/organizacion/empresas/{company}", companies.Update).Name("organization.companies.update")
		route.Get("/organizacion/empresas/{company}/logo", logos.ShowCompany).Name("organization.companies.logo")
	})
}

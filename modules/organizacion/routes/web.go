package routes

import (
	"go.laravel.com/auth"
	"go.laravel.com/config"
	"go.laravel.com/routing"

	"app/modules/organizacion/handlers/empresas"
	"app/modules/organizacion/handlers/logos"
	"app/modules/organizacion/handlers/organizacion"
)

func Web(route *routing.Router, cfg *config.Config) {
	route.Middleware(auth.Authenticate{}).Group(func(route *routing.Router) {
		route.Get("/organizacion", organizacion.Index).Name("organizacion.index")
		route.Get("/organizacion/empresas", empresas.Index).Name("organizacion.empresas.index")
		route.Post("/organizacion/empresas", empresas.Store).Name("organizacion.empresas.store")
		route.Put("/organizacion/empresas/{empresa}", empresas.Update).Name("organizacion.empresas.update")
		route.Get("/organizacion/empresas/{empresa}/logo", logos.Show).Name("organizacion.empresas.logo")
	})
}

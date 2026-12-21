package organizacion

import (
	laravel "go.laravel.com"

	"app/modules/organizacion/database/migrations"
	"app/modules/organizacion/routes"
)

type Module struct{}

func New() *Module {
	return &Module{}
}

func (m *Module) Register(app *laravel.Registrar) error {
	app.Web(routes.Web)
	app.Migrations(migrations.All...)
	return nil
}

package organization

import (
	laravel "go.laravel.com"

	"app/modules/organization/database/migrations"
	"app/modules/organization/routes"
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

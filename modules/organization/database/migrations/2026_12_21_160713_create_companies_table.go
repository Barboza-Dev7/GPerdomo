package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createCompaniesTable(ctx context.Context) error {
	return schema.Create(ctx, "empresas", func(table *schema.Blueprint) {
		table.ID()
		table.String("razon_social").Length(200)
		table.String("nombre_comercial").Length(150).Nullable()
		table.String("nit").Length(20).Unique()
		table.String("logo").Length(255).Nullable()
		table.Boolean("activa").Default(true)
		table.Timestamps()
	})
}

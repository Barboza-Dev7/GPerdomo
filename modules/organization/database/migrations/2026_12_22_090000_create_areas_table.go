package migrations

import (
	"context"

	"go.laravel.com/db"
	"go.laravel.com/schema"
)

func createAreasTable(ctx context.Context) error {
	err := schema.Create(ctx, "areas", func(table *schema.Blueprint) {
		table.ID()
		table.String("nombre").Length(100)
		table.Text("descripcion").Nullable()
		table.Boolean("activo").Default(true)
		table.Timestamps()
	})
	if err != nil {
		return err
	}
	_, err = db.Exec(ctx, "CREATE UNIQUE INDEX areas_nombre_unique ON areas (lower(nombre))")
	return err
}

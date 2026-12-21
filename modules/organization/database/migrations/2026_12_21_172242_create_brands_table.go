package migrations

import (
	"context"

	"go.laravel.com/db"
	"go.laravel.com/schema"
)

func createBrandsTable(ctx context.Context) error {
	err := schema.Create(ctx, "marcas", func(table *schema.Blueprint) {
		table.ID()
		table.String("nombre").Length(100)
		table.Text("descripcion").Nullable()
		table.String("logo").Length(255).Nullable()
		table.Boolean("activa").Default(true)
		table.Timestamps()
	})
	if err != nil {
		return err
	}
	_, err = db.Exec(ctx, "CREATE UNIQUE INDEX marcas_nombre_unique ON marcas (lower(nombre))")
	return err
}

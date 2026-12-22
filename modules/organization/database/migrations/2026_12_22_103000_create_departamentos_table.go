package migrations

import (
	"context"

	"go.laravel.com/db"
	"go.laravel.com/schema"
)

func createDepartmentsTable(ctx context.Context) error {
	err := schema.Create(ctx, "departamentos", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("area_id").References("areas", "id").RestrictOnDelete()
		table.Index("area_id")
		table.String("nombre").Length(100)
		table.Text("descripcion").Nullable()
		table.Boolean("activo").Default(true)
		table.Timestamps()
	})
	if err != nil {
		return err
	}
	_, err = db.Exec(ctx, "CREATE UNIQUE INDEX departamentos_area_nombre_unique ON departamentos (area_id, lower(nombre))")
	return err
}

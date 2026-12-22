package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createBranchBrandTable(ctx context.Context) error {
	return schema.Create(ctx, "sede_marca", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("sede_id").References("sedes", "id").RestrictOnDelete()
		table.ForeignID("marca_id").References("marcas", "id").RestrictOnDelete()
		table.Boolean("activo").Default(true)
		table.Timestamps()
		table.Unique("sede_id", "marca_id")
		table.Index("marca_id")
	})
}

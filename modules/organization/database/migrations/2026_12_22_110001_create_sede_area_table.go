package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createBranchAreaTable(ctx context.Context) error {
	return schema.Create(ctx, "sede_area", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("sede_id").References("sedes", "id").RestrictOnDelete()
		table.ForeignID("area_id").References("areas", "id").RestrictOnDelete()
		table.Boolean("activo").Default(true)
		table.Timestamps()
		table.Unique("sede_id", "area_id")
		table.Index("area_id")
	})
}

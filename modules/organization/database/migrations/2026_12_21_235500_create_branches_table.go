package migrations

import (
	"context"
	"go.laravel.com/schema"
)

func createBranchesTable(ctx context.Context) error {
	return schema.Create(ctx, "sedes", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("empresa_id").References("empresas", "id").RestrictOnDelete()
		table.Index("empresa_id")
		table.String("nombre").Length(150)
		table.String("departamento").Length(100)
		table.String("ciudad").Length(100)
		table.String("direccion").Length(255)
		table.String("telefono").Length(30).Nullable()
		table.Boolean("activa").Default(true)
		table.String("foto").Nullable()
		table.Timestamps()
	})
}

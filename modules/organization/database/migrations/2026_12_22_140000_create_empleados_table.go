package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createEmployeesTable(ctx context.Context) error {
	return schema.Create(ctx, "empleados", func(table *schema.Blueprint) {
		table.ID()
		table.String("tipo_documento").Length(10)
		table.String("numero_documento").Length(30)
		table.String("nombres").Length(100)
		table.String("apellidos").Length(100)
		table.String("telefono").Length(20).Nullable()
		table.String("correo").Length(255).Nullable()
		table.String("foto").Nullable()
		table.Boolean("activo").Default(true)
		table.ForeignID("user_id").Nullable().References("users", "id").NullOnDelete()
		table.Unique("user_id")
		table.Unique("tipo_documento", "numero_documento")
		table.Timestamps()
	})
}

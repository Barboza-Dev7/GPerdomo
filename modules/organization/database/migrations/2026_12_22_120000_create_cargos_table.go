package migrations

import (
	"context"

	"go.laravel.com/db"
	"go.laravel.com/schema"
)

func createJobTitlesTable(ctx context.Context) error {
	if _, err := db.Exec(ctx, "ALTER TABLE departamentos ADD CONSTRAINT departamentos_area_id_id_unique UNIQUE (area_id, id)"); err != nil {
		return err
	}
	if err := schema.Create(ctx, "cargos", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("area_id").References("areas", "id").RestrictOnDelete()
		table.BigInteger("departamento_id").Nullable()
		table.String("nombre").Length(100)
		table.Text("descripcion").Nullable()
		table.Boolean("activo").Default(true)
		table.Timestamps()
	}); err != nil {
		return err
	}
	if _, err := db.Exec(ctx, `ALTER TABLE cargos ADD CONSTRAINT cargos_area_departamento_foreign
 FOREIGN KEY (area_id, departamento_id) REFERENCES departamentos (area_id, id) ON DELETE RESTRICT`); err != nil {
		return err
	}
	_, err := db.Exec(ctx, `CREATE UNIQUE INDEX cargos_estructura_nombre_unique
 ON cargos (area_id, departamento_id, lower(nombre)) NULLS NOT DISTINCT`)
	return err
}

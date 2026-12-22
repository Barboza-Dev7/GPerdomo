package migrations

import (
	"context"

	"go.laravel.com/db"
	"go.laravel.com/schema"
)

func createPositionsTable(ctx context.Context) error {
	if _, err := db.Exec(ctx, "ALTER TABLE sedes ADD CONSTRAINT sedes_empresa_id_unique UNIQUE (empresa_id, id)"); err != nil {
		return err
	}
	if err := schema.Create(ctx, "puestos", func(t *schema.Blueprint) {
		t.ID()
		t.ForeignID("empresa_id").Nullable().References("empresas", "id").RestrictOnDelete()
		t.ForeignID("sede_id").Nullable().References("sedes", "id").RestrictOnDelete()
		t.ForeignID("cargo_id").References("cargos", "id").RestrictOnDelete()
		t.ForeignID("puesto_superior_id").Nullable().References("puestos", "id").RestrictOnDelete()
		t.String("nombre").Length(150)
		t.Text("descripcion").Nullable()
		t.String("cobertura").Length(12).Default("empresa")
		t.Boolean("activo").Default(true)
		t.Timestamps()
		t.Index("sede_id")
		t.Index("cargo_id")
		t.Index("puesto_superior_id")
	}); err != nil {
		return err
	}
	if _, err := db.Exec(ctx, `ALTER TABLE puestos
 ADD CONSTRAINT puestos_sede_empresa_foreign FOREIGN KEY (empresa_id,sede_id) REFERENCES sedes (empresa_id,id) ON UPDATE RESTRICT ON DELETE RESTRICT,
 ADD CONSTRAINT puestos_superior_distinto CHECK (puesto_superior_id <> id),
 ADD CONSTRAINT puestos_cobertura_valida CHECK (cobertura IN ('empresa','empresas','grupo')
 AND (empresa_id IS NOT NULL OR (cobertura <> 'empresa' AND sede_id IS NULL)))`); err != nil {
		return err
	}
	if _, err := db.Exec(ctx, "CREATE UNIQUE INDEX puestos_identificacion_unique ON puestos (empresa_id,sede_id,lower(nombre)) NULLS NOT DISTINCT"); err != nil {
		return err
	}
	if err := schema.Create(ctx, "puesto_empresa", func(t *schema.Blueprint) {
		t.ForeignID("puesto_id").References("puestos", "id").CascadeOnDelete()
		t.ForeignID("empresa_id").References("empresas", "id").RestrictOnDelete()
		t.Primary("puesto_id", "empresa_id")
		t.Index("empresa_id")
	}); err != nil {
		return err
	}
	if err := schema.Create(ctx, "puesto_sede", func(t *schema.Blueprint) {
		t.BigInteger("puesto_id")
		t.BigInteger("empresa_id")
		t.ForeignID("sede_id").References("sedes", "id").RestrictOnDelete()
		t.Primary("puesto_id", "sede_id")
		t.Index("puesto_id", "empresa_id")
		t.Index("sede_id")
	}); err != nil {
		return err
	}
	if _, err := db.Exec(ctx, `ALTER TABLE puesto_sede
 ADD FOREIGN KEY (puesto_id,empresa_id) REFERENCES puesto_empresa (puesto_id,empresa_id) ON DELETE CASCADE,
 ADD FOREIGN KEY (empresa_id,sede_id) REFERENCES sedes (empresa_id,id) ON UPDATE RESTRICT ON DELETE RESTRICT`); err != nil {
		return err
	}
	return schema.Create(ctx, "puesto_eventos", func(t *schema.Blueprint) {
		t.ID()
		t.ForeignID("puesto_id").References("puestos", "id").RestrictOnDelete()
		t.ForeignID("usuario_id").Nullable().References("users", "id").NullOnDelete()
		t.String("tipo").Length(40)
		t.JSONB("datos")
		t.Timestamp("created_at")
		t.Index("puesto_id", "created_at")
	})
}

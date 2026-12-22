package migrations

import (
	"context"

	"go.laravel.com/db"
)

func createSupportsTable(ctx context.Context) error {
	_, err := db.Exec(ctx, `CREATE TABLE apoyos_temporales (
 id BIGSERIAL PRIMARY KEY,
 empleado_id BIGINT NOT NULL REFERENCES empleados(id) ON DELETE RESTRICT,
 creado_por_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 inicio TIMESTAMPTZ NOT NULL,
 fin TIMESTAMPTZ NOT NULL,
 motivo TEXT NOT NULL,
 activo BOOLEAN NOT NULL DEFAULT true,
 cancelado_por_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
 fin_original TIMESTAMPTZ,
 sede_origen_id BIGINT NOT NULL REFERENCES sedes(id),
 sede_destino_id BIGINT NOT NULL REFERENCES sedes(id),
 CHECK(sede_destino_id <> sede_origen_id),
 asignacion_id BIGINT NOT NULL,
 FOREIGN KEY (empleado_id,asignacion_id) REFERENCES asignaciones(empleado_id,id),
 CHECK (inicio < fin),
 EXCLUDE USING gist (numrange(empleado_id,empleado_id,'[]') WITH &&, tstzrange(inicio,fin,'[)') WITH &&) WHERE (activo)
)`)
	return err
}

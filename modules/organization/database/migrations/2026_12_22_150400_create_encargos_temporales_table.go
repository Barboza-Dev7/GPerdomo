package migrations

import (
	"context"

	"go.laravel.com/db"
)

func createDelegationsTable(ctx context.Context) error {
	_, err := db.Exec(ctx, `CREATE TABLE encargos_temporales (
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
 puesto_destino_id BIGINT NOT NULL REFERENCES puestos(id),
 EXCLUDE USING gist (numrange(puesto_destino_id,puesto_destino_id,'[]') WITH &&, tstzrange(inicio,fin,'[)') WITH &&) WHERE (activo),
 asignacion_id BIGINT NOT NULL,
 FOREIGN KEY (empleado_id,asignacion_id) REFERENCES asignaciones(empleado_id,id),
 CHECK (inicio < fin),
 EXCLUDE USING gist (numrange(empleado_id,empleado_id,'[]') WITH &&, tstzrange(inicio,fin,'[)') WITH &&) WHERE (activo)
)`)
	return err
}

package migrations

import (
	"context"

	"go.laravel.com/db"
)

func createAbsencesTable(ctx context.Context) error {
	_, err := db.Exec(ctx, `CREATE TABLE ausencias (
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
 tipo TEXT NOT NULL,
 
 CHECK (inicio < fin),
 EXCLUDE USING gist (numrange(empleado_id,empleado_id,'[]') WITH &&, tstzrange(inicio,fin,'[)') WITH &&) WHERE (activo)
)`)
	return err
}

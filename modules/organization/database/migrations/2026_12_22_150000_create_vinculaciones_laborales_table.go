package migrations

import (
	"context"

	"go.laravel.com/db"
)

func createEmploymentsTable(ctx context.Context) error {
	_, err := db.Exec(ctx, `CREATE TABLE vinculaciones_laborales (
 id BIGSERIAL PRIMARY KEY,
 empleado_id BIGINT NOT NULL REFERENCES empleados(id) ON DELETE RESTRICT,
 creado_por_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 empresa_id BIGINT NOT NULL REFERENCES empresas(id) ON DELETE RESTRICT,
 fecha_ingreso DATE NOT NULL,
 fecha_retiro DATE,
 motivo_retiro TEXT,
 retirado_por_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
 UNIQUE (empleado_id,id),
 CHECK (fecha_retiro > fecha_ingreso),
 EXCLUDE USING gist (numrange(empleado_id,empleado_id,'[]') WITH &&, daterange(fecha_ingreso,fecha_retiro,'[)') WITH &&)
)`)
	return err
}

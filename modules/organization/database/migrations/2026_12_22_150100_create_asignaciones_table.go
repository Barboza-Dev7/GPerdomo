package migrations

import (
	"context"

	"go.laravel.com/db"
)

func createAssignmentsTable(ctx context.Context) error {
	_, err := db.Exec(ctx, `CREATE TABLE asignaciones (
 id BIGSERIAL PRIMARY KEY,
 empleado_id BIGINT NOT NULL REFERENCES empleados(id) ON DELETE RESTRICT,
 creado_por_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 vinculacion_laboral_id BIGINT NOT NULL,
 puesto_id BIGINT NOT NULL REFERENCES puestos(id) ON DELETE RESTRICT,
 fecha_inicio DATE NOT NULL,
 fecha_fin DATE,
 activo BOOLEAN NOT NULL DEFAULT true,
 principal BOOLEAN NOT NULL,
 temporal BOOLEAN NOT NULL DEFAULT false,
 estructura_cargo JSONB NOT NULL,
 continuidad_acceso_id BIGINT REFERENCES asignaciones(id),
 traslado_desde_id BIGINT REFERENCES asignaciones(id),
 fin_anterior DATE,
 UNIQUE(empleado_id,id),
 FOREIGN KEY (empleado_id,vinculacion_laboral_id) REFERENCES vinculaciones_laborales(empleado_id,id),
 CHECK (fecha_fin >= fecha_inicio),
 CHECK (NOT temporal OR fecha_fin IS NOT NULL),
 EXCLUDE USING gist (numrange(puesto_id,puesto_id,'[]') WITH &&, daterange(fecha_inicio,fecha_fin,'[]') WITH &&) WHERE (activo),
 EXCLUDE USING gist (numrange(empleado_id,empleado_id,'[]') WITH &&, daterange(fecha_inicio,fecha_fin,'[]') WITH &&) WHERE (activo AND principal)
)`)
	if err != nil {
		return err
	}
	for _, statement := range []string{"CREATE INDEX asignaciones_empleado_periodo ON asignaciones(empleado_id,fecha_inicio)", "CREATE INDEX asignaciones_puesto_periodo ON asignaciones(puesto_id,fecha_inicio)"} {
		if _, err := db.Exec(ctx, statement); err != nil {
			return err
		}
	}
	return nil
}

package assignments

import (
	"context"
	"time"

	"go.laravel.com/db"

	requests "app/modules/organization/requests/assignments"
	"app/modules/organization/services/positions"
)

type Invalid struct{ Field, Message string }

func (i Invalid) Error() string { return i.Message }

type Change struct {
	requests.Save
	Employee, Author, ID int64
	Action               string
	today                string
}

func (c Change) Apply(ctx context.Context) error {
	return db.Transaction(ctx, func(ctx context.Context) error {
		// Coordinate with the lock used when saving the position hierarchy.
		if _, err := db.Exec(ctx, positions.StructureLock); err != nil {
			return err
		}
		rows, err := db.Select[struct{ Today string }](ctx, "SELECT (now() AT TIME ZONE 'America/Bogota')::date::text AS today FROM empleados WHERE id=? AND activo FOR UPDATE", c.Employee)
		if err != nil {
			return err
		}
		if len(rows) == 0 {
			return Invalid{"form", "Selecciona un empleado activo."}
		}
		c.today = rows[0].Today
		if err := c.execute(ctx); err != nil {
			return err
		}
		return c.checkPeriods(ctx)
	})
}

func (c Change) execute(ctx context.Context) error {
	if (c.Action == "anulaciones" || c.Action == "finalizaciones") && c.Reason == "" {
		return Invalid{"reason", "Escribe el motivo del cambio."}
	}
	switch c.Action {
	case "vinculaciones":
		return c.hire(ctx)
	case "retiros":
		return c.leave(ctx)
	case "ausencias", "apoyos", "encargos":
		return c.movement(ctx)
	case "cancelaciones":
		return c.cancelMovement(ctx)
	case "asignaciones":
		return c.assign(ctx, nil)
	}
	a, err := c.current(ctx, c.ID)
	if err != nil {
		return err
	}
	if a.Version != c.Version {
		return Invalid{"form", "La asignación cambió. Actualiza el historial."}
	}
	switch c.Action {
	case "traslados":
		return c.assign(ctx, &a)
	case "reversiones":
		return c.reverse(ctx, a)
	case "principal":
		return c.promote(ctx, a, c.Effective)
	case "anulaciones":
		if a.Start < c.today || a.Previous != 0 {
			return Invalid{"form", "Finaliza el periodo iniciado o revierte el traslado programado."}
		}
		return c.close(ctx, a, a.Start, true)
	case "finalizaciones", "editar":
		return c.edit(ctx, a)
	}
	return Invalid{"form", "Acción desconocida."}
}

func valid(day string) bool {
	t, err := time.Parse(time.DateOnly, day)
	return err == nil && t.Year() > 0
}
func shift(day string, n int) string {
	t, _ := time.Parse(time.DateOnly, day)
	return t.AddDate(0, 0, n).Format(time.DateOnly)
}

func require(ctx context.Context, field, message, sql string, args ...any) error {
	rows, err := db.Select[struct{ OK bool }](ctx, "SELECT ("+sql+") IS TRUE AS ok", args...)
	if err != nil {
		return err
	}
	if !rows[0].OK {
		return Invalid{field, message}
	}
	return nil
}

func (c Change) checkPeriods(ctx context.Context) error {
	// Equality of both unions detects gaps even in future or open-ended periods.
	if err := require(ctx, "form", "Cada día con asignaciones necesita una principal. Selecciona un reemplazo o ajusta las fechas.", `SELECT range_agg(period) IS NOT DISTINCT FROM (range_agg(period) FILTER (WHERE principal))
FROM (SELECT daterange(fecha_inicio,fecha_fin,'[]') period,principal FROM asignaciones WHERE activo AND empleado_id=?) periods`, c.Employee); err != nil {
		return err
	}
	if err := require(ctx, "form", "Las fechas deben estar dentro de la vinculación laboral.", `NOT EXISTS(SELECT 1 FROM asignaciones a JOIN vinculaciones_laborales v ON v.id=a.vinculacion_laboral_id
WHERE a.empleado_id=? AND a.activo AND NOT daterange(v.fecha_ingreso,v.fecha_retiro,'[)') @> daterange(a.fecha_inicio,a.fecha_fin,'[]'))`, c.Employee); err != nil {
		return err
	}
	if err := c.checkDelegations(ctx); err != nil {
		return err
	}
	return require(ctx, "form", "Hay apoyos o encargos fuera del periodo. Finalízalos o cancélalos antes del cambio.", `NOT EXISTS(SELECT 1 FROM (
 SELECT asignacion_id,inicio,fin FROM apoyos_temporales WHERE activo AND empleado_id=?
 UNION ALL SELECT asignacion_id,inicio,fin FROM encargos_temporales WHERE activo AND empleado_id=?) m
 JOIN asignaciones a ON a.id=m.asignacion_id WHERE NOT a.activo OR NOT daterange(a.fecha_inicio,a.fecha_fin,'[]') @> daterange((m.inicio AT TIME ZONE 'America/Bogota')::date,((m.fin-interval '1 microsecond') AT TIME ZONE 'America/Bogota')::date,'[]'))`, c.Employee, c.Employee)
}

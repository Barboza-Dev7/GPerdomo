package assignments

import (
	"context"

	"go.laravel.com/db"
)

func (c Change) edit(ctx context.Context, a Period) error {
	if c.Action == "finalizaciones" {
		if !validEnd(a.Start, c.End, true) || c.End < shift(c.today, -1) || a.End != "" && c.End > a.End {
			return Invalid{"end", "Indica el último día trabajado dentro del periodo."}
		}
		return c.close(ctx, a, shift(c.End, 1), false)
	}
	if !validEnd(a.Start, c.End, c.Temporary) || c.End != "" && c.End < c.today {
		return Invalid{"end", "Revisa la fecha final o utiliza Finalizar."}
	}
	if c.Temporary != a.Temporary && a.Start >= c.today && c.Effective != "" && c.Effective != a.Start {
		return Invalid{"form", "Esta asignación se edita desde su inicio. Actualiza el historial y vuelve a intentarlo."}
	}
	if c.Temporary != a.Temporary && a.Start < c.today {
		if !valid(c.Effective) || c.Effective < c.today || a.End != "" && c.Effective > a.End || c.End != "" && c.Effective > c.End {
			return Invalid{"effective", "Selecciona una fecha de cambio dentro del periodo."}
		}
		return c.segment(ctx, a, c.Effective, a.Primary, c.Temporary, c.End)
	}
	_, err := db.Exec(ctx, "UPDATE asignaciones SET temporal=?,fecha_fin=nullif(?::text,'')::date,updated_at=clock_timestamp() WHERE id=?", c.Temporary, c.End, a.ID)
	if err != nil {
		return err
	}
	return c.audit(ctx, a, a.ID)
}

func (c Change) promote(ctx context.Context, a Period, day string) error {
	if !valid(day) || day < c.today || day < a.Start || a.End != "" && day > a.End || a.Primary {
		field := "effective"
		if c.Action != "principal" {
			field = "replacement"
		}
		return Invalid{field, "Elige una secundaria vigente en la fecha del cambio."}
	}
	others, err := db.Select[Period](ctx, periodSQL+" WHERE a.empleado_id=? AND a.activo AND a.principal AND daterange(a.fecha_inicio,a.fecha_fin,'[]') @> ?::date", c.Employee, day)
	if err != nil {
		return err
	}
	for _, old := range others {
		// A time-limited promotion returns the previous holder to primary.
		if a.End != "" && (old.End == "" || old.End > a.End) {
			if err := c.segment(ctx, old, shift(a.End, 1), true, old.Temporary, old.End); err != nil {
				return err
			}
			old.End = a.End
		}
		if err := c.segment(ctx, old, day, false, old.Temporary, old.End); err != nil {
			return err
		}
	}
	return c.segment(ctx, a, day, true, a.Temporary, a.End)
}

func (c Change) segment(ctx context.Context, a Period, day string, primary, temporary bool, end string) error {
	if day == a.Start {
		if _, err := db.Exec(ctx, "UPDATE asignaciones SET principal=?,updated_at=clock_timestamp() WHERE id=?", primary, a.ID); err != nil {
			return err
		}
		return c.audit(ctx, a, a.ID)
	}
	if err := c.close(ctx, a, day, false); err != nil {
		return err
	}
	rows, err := db.Select[struct{ ID int64 }](ctx, `INSERT INTO asignaciones(empleado_id,vinculacion_laboral_id,puesto_id,fecha_inicio,fecha_fin,principal,temporal,estructura_cargo,continuidad_acceso_id,creado_por_id)
SELECT empleado_id,vinculacion_laboral_id,puesto_id,?,nullif(?::text,'')::date,?,?,estructura_cargo,coalesce(continuidad_acceso_id,id),? FROM asignaciones WHERE id=? RETURNING id`, day, end, primary, temporary, c.Author, a.ID)
	if err != nil {
		return err
	}
	for _, table := range []string{"apoyos_temporales", "encargos_temporales"} {
		if _, err := db.Exec(ctx, "UPDATE "+table+" SET asignacion_id=? WHERE asignacion_id=? AND inicio>=?::date::timestamp AT TIME ZONE 'America/Bogota' AND activo", rows[0].ID, a.ID, day); err != nil {
			return err
		}
	}
	return c.audit(ctx, Period{}, rows[0].ID)
}

func (c Change) reverse(ctx context.Context, a Period) error {
	if a.Previous == 0 || a.Start < c.today || c.Reason == "" {
		return Invalid{"form", "Solo puedes revertir un traslado pendiente con motivo."}
	}
	rows, err := db.Select[Period](ctx, periodSQL+" WHERE a.id=? AND a.empleado_id=? AND a.activo AND a.fecha_fin=?::date-1", a.Previous, c.Employee, a.Start)
	if err != nil {
		return err
	}
	if len(rows) != 1 {
		return Invalid{"form", "El origen cambió. Revisa el historial."}
	}
	if err := c.close(ctx, a, a.Start, true); err != nil {
		return err
	}
	if _, err := db.Exec(ctx, "UPDATE asignaciones SET fecha_fin=nullif(?::text,'')::date,updated_at=clock_timestamp() WHERE id=?", a.OldEnd, a.Previous); err != nil {
		return err
	}
	return c.audit(ctx, rows[0], a.Previous)
}

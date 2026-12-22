package assignments

import (
	"context"
	"encoding/json/v2"

	"go.laravel.com/db"
)

type Period struct {
	ID        int64  `json:"id"`
	Position  int64  `json:"position"`
	Employee  int64  `json:"employee"`
	Start     string `json:"start"`
	End       string `json:"end"`
	Primary   bool   `json:"primary"`
	Temporary bool   `json:"temporary"`
	Active    bool   `json:"active"`
	Previous  int64  `json:"previous"`
	OldEnd    string `json:"-" db:"old_end"`
	Version   string `json:"version"`
	Title     string `json:"title"`
}

const periodSQL = `SELECT a.id,a.puesto_id AS position,a.empleado_id AS employee,a.fecha_inicio::text AS start,coalesce(a.fecha_fin::text,'') AS "end",a.principal AS "primary",a.temporal AS temporary,a.activo AS active,
coalesce(a.traslado_desde_id,0) AS previous,coalesce(a.fin_anterior::text,'') AS old_end,a.updated_at::text AS version,a.estructura_cargo->>'cargo' AS title FROM asignaciones a`

func (c Change) current(ctx context.Context, id int64) (Period, error) {
	rows, err := db.Select[Period](ctx, periodSQL+" WHERE a.id=? AND a.empleado_id=? AND a.activo AND (a.fecha_fin IS NULL OR a.fecha_fin>=?::date)", id, c.Employee, c.today)
	if err != nil {
		return Period{}, err
	}
	if len(rows) == 0 {
		return Period{}, Invalid("La asignación no está disponible para este empleado.")
	}
	return rows[0], nil
}

func (c Change) audit(ctx context.Context, before Period, id int64) error {
	payload, err := json.Marshal(before)
	if err != nil {
		return err
	}
	_, err = db.Exec(ctx, `INSERT INTO puesto_eventos(puesto_id,usuario_id,tipo,datos,created_at)
SELECT puesto_id,?,?,jsonb_build_object('operacion',txid_current(),'motivo',?::text,'antes',?::jsonb,'despues',to_jsonb(a)),now() FROM asignaciones a WHERE id=?`, c.Author, c.Action, c.Reason, string(payload), id)
	return err
}

func (c Change) assign(ctx context.Context, old *Period) error {
	if !valid(c.Start) {
		return Invalid("Indica una fecha de inicio.")
	}
	var previous int64
	var oldEnd string
	if old != nil {
		if c.Reason == "" || c.Start < c.today || c.Start <= old.Start || old.Position == c.Position || old.End != "" && c.Start > old.End {
			return Invalid("Indica un motivo, otro puesto y una fecha vigente posterior al inicio.")
		}
		previous, oldEnd = old.ID, old.End
		c.Temporary = old.Temporary
		if c.End == "" {
			c.End = old.End
		}
		if err := c.close(ctx, *old, c.Start, false); err != nil {
			return err
		}
	}
	if !validEnd(c.Start, c.End, c.Temporary) {
		return Invalid("Revisa el fin del periodo. Las asignaciones temporales necesitan una fecha final.")
	}
	rows, err := db.Select[struct{ ID int64 }](ctx, `INSERT INTO asignaciones(empleado_id,vinculacion_laboral_id,puesto_id,fecha_inicio,fecha_fin,principal,temporal,estructura_cargo,creado_por_id,traslado_desde_id,fin_anterior)
SELECT v.empleado_id,v.id,p.id,?::date,NULLIF(?::text,'')::date,
NOT EXISTS(SELECT 1 FROM asignaciones x WHERE x.empleado_id=v.empleado_id AND x.activo AND x.principal AND daterange(x.fecha_inicio,x.fecha_fin,'[]') @> ?::date),?,
jsonb_build_object('cargo',c.nombre,'area',ar.nombre,'departamento',d.nombre,'puesto',p.nombre,'origen','alta'),?,nullif(?::bigint,0),nullif(?::text,'')::date
FROM vinculaciones_laborales v JOIN empresas e ON e.id=v.empresa_id AND e.activa
JOIN puestos p ON p.id=? AND p.activo JOIN cargos c ON c.id=p.cargo_id AND c.activo JOIN areas ar ON ar.id=c.area_id AND ar.activo
LEFT JOIN departamentos d ON d.id=c.departamento_id
WHERE v.empleado_id=? AND v.fecha_retiro IS NULL AND v.fecha_ingreso<=?::date AND coalesce(d.activo,true)
AND (p.empresa_id IS NULL OR EXISTS(SELECT 1 FROM empresas WHERE id=p.empresa_id AND activa))
AND (p.sede_id IS NULL OR EXISTS(SELECT 1 FROM sedes s JOIN sede_area sa ON sa.sede_id=s.id WHERE s.id=p.sede_id AND s.activa AND sa.activo AND sa.area_id=c.area_id))
AND (p.cobertura='grupo' OR EXISTS(SELECT 1 FROM puesto_empresa pe JOIN empresas co ON co.id=pe.empresa_id WHERE pe.puesto_id=p.id AND co.activa))
RETURNING id`, c.Start, c.End, c.Start, c.Temporary, c.Author, previous, oldEnd, c.Position, c.Employee, c.Start)
	if err != nil {
		return err
	}
	if len(rows) == 0 {
		return Invalid("Revisa la vinculación, el ingreso y la habilitación del puesto, cargo, área y sede.")
	}
	return c.audit(ctx, Period{}, rows[0].ID)
}

func validEnd(start, end string, temporary bool) bool {
	if end == "" {
		return !temporary
	}
	return valid(end) && end >= start
}

func (c Change) close(ctx context.Context, a Period, cut string, cancel bool) error {
	_, err := db.Exec(ctx, `UPDATE asignaciones SET activo=?,fecha_fin=CASE WHEN ? THEN fecha_fin ELSE ?::date-1 END,updated_at=clock_timestamp() WHERE id=?`, !cancel, cancel, cut, a.ID)
	if err != nil {
		return err
	}
	if err := c.audit(ctx, a, a.ID); err != nil {
		return err
	}
	if a.Primary && c.Replacement != 0 && (c.Action == "anulaciones" || c.Action == "finalizaciones") {
		other, err := c.current(ctx, c.Replacement)
		if err != nil {
			return err
		}
		c.Replacement = 0
		return c.promote(ctx, other, cut)
	}
	return nil
}

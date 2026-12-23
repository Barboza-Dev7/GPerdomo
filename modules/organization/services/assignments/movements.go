package assignments

import (
	"context"
	"slices"
	"time"

	"go.laravel.com/db"

	"app/modules/organization/services/positions"
)

var movementTables = map[string]string{"apoyos": "apoyos_temporales", "encargos": "encargos_temporales", "ausencias": "ausencias"}

func (c Change) movement(ctx context.Context) error {
	zone, err := time.LoadLocation("America/Bogota")
	if err != nil {
		return err
	}
	start, err := time.ParseInLocation("2006-01-02T15:04", c.Start, zone)
	end, endErr := time.ParseInLocation("2006-01-02T15:04", c.End, zone)
	if err != nil || endErr != nil || !end.After(start) || c.Reason == "" {
		return Invalid{"end", "Revisa las horas y escribe el motivo."}
	}
	if err := require(ctx, "start", "El movimiento debe quedar dentro de la vinculación.", `EXISTS(SELECT 1 FROM vinculaciones_laborales WHERE empleado_id=? AND fecha_retiro IS NULL AND fecha_ingreso<=?::date)`, c.Employee, start.Format(time.DateOnly)); err != nil {
		return err
	}
	for _, table := range movementTables {
		if err := require(ctx, "start", "Ya hay un movimiento del empleado en ese horario.", "NOT EXISTS(SELECT 1 FROM "+table+" WHERE activo AND empleado_id=? AND inicio<? AND fin>?)", c.Employee, end, start); err != nil {
			return err
		}
	}
	args := []any{c.Employee, c.Author, start, end, c.Reason}
	if c.Action == "ausencias" {
		if !slices.Contains([]string{"Vacaciones", "Incapacidad", "Permiso", "Licencia", "Otra"}, c.Kind) {
			return Invalid{"kind", "Selecciona el tipo de ausencia."}
		}
		_, err = db.Exec(ctx, "INSERT INTO ausencias(empleado_id,creado_por_id,inicio,fin,motivo,tipo) VALUES(?,?,?,?,?,?)", append(args, c.Kind)...)
		return err
	}
	a, err := c.current(ctx, c.Source)
	if err != nil {
		return err
	}
	args = append(args, a.ID, c.Destination)
	if c.Action == "apoyos" {
		if err := require(ctx, "destination", "Revisa el origen y selecciona otra sede activa con el área habilitada.", `EXISTS(SELECT 1 FROM puestos p JOIN cargos c ON c.id=p.cargo_id AND c.activo
JOIN sedes s ON s.id=? AND s.activa JOIN empresas e ON e.id=s.empresa_id AND e.activa
JOIN sede_area sa ON sa.sede_id=s.id AND sa.area_id=c.area_id AND sa.activo
JOIN sedes o ON o.id=? AND o.activa AND o.id<>s.id JOIN empresas eo ON eo.id=o.empresa_id AND eo.activa
WHERE p.id=? AND (p.sede_id=o.id OR (p.sede_id IS NULL AND (p.cobertura='grupo' OR EXISTS(SELECT 1 FROM puesto_empresa pe WHERE pe.puesto_id=p.id AND pe.empresa_id=o.empresa_id AND (NOT EXISTS(SELECT 1 FROM puesto_sede ps WHERE ps.puesto_id=p.id AND ps.empresa_id=o.empresa_id) OR EXISTS(SELECT 1 FROM puesto_sede ps WHERE ps.puesto_id=p.id AND ps.sede_id=o.id)))))))`, c.Destination, c.Origin, a.Position); err != nil {
			return err
		}
		_, err = db.Exec(ctx, "INSERT INTO apoyos_temporales(empleado_id,creado_por_id,inicio,fin,motivo,asignacion_id,sede_destino_id,sede_origen_id) VALUES(?,?,?,?,?,?,?,?)", append(args, c.Origin)...)
		return err
	}
	if err := require(ctx, "destination", "Elige un puesto activo.", "? IN ("+positions.EnabledPosition+")", c.Destination); err != nil {
		return err
	}
	_, err = db.Exec(ctx, "INSERT INTO encargos_temporales(empleado_id,creado_por_id,inicio,fin,motivo,asignacion_id,puesto_destino_id) VALUES(?,?,?,?,?,?,?)", args...)
	return err
}

func (c Change) cancelMovement(ctx context.Context) error {
	table, ok := movementTables[c.Kind]
	if !ok {
		return Invalid{"form", "Tipo de movimiento inválido."}
	}
	rows, err := db.Select[struct{ ID int64 }](ctx, "UPDATE "+table+` SET activo=inicio<now(),fin_original=fin,fin=CASE WHEN inicio<now() THEN now() ELSE fin END,cancelado_por_id=?,updated_at=now() WHERE empleado_id=? AND id=? AND activo AND fin>now() RETURNING id`, c.Author, c.Employee, c.ID)
	if err != nil {
		return err
	}
	if len(rows) == 0 {
		return Invalid{"form", "El movimiento ya no está disponible."}
	}
	return nil
}

// Carry the common interval through each delegation. A cycle only matters
// when the responsibilities coincide, including secondary positions.
func (c Change) checkDelegations(ctx context.Context) error {
	return require(ctx, "form", "El encargo generaría una delegación circular o sobre un puesto propio.", `NOT EXISTS(
WITH RECURSIVE links AS (
 SELECT t.empleado_id AS employee,t.puesto_destino_id AS target,a.puesto_id AS source,
 tstzrange(t.inicio,t.fin,'[)') * tstzrange(a.fecha_inicio::timestamp AT TIME ZONE 'America/Bogota',
 (a.fecha_fin+1)::timestamp AT TIME ZONE 'America/Bogota','[)') AS span
 FROM encargos_temporales t JOIN asignaciones a ON a.empleado_id=t.empleado_id
 WHERE t.activo AND a.activo
), chain(root,node,span) AS (
 SELECT target,source,span FROM links WHERE employee=? AND NOT isempty(span)
 UNION
 SELECT c.root,l.source,c.span*l.span FROM chain c JOIN links l ON l.target=c.node WHERE c.span && l.span
)
SELECT 1 FROM chain WHERE node=root)`, c.Employee)
}

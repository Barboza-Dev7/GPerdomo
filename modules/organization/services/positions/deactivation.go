package positions

import (
	"context"
	"errors"

	"go.laravel.com/db"
	"go.laravel.com/model"

	"app/modules/organization/models"
)

var ErrInUse = errors.New("Hay vinculaciones, asignaciones o movimientos vigentes o programados. Resuélvelos antes de desactivar este registro.")

const StructureLock = "SELECT pg_advisory_xact_lock(74320117)"

// An explicit branch selection limits coverage to those branches.
const activeCoverage = `SELECT pe.puesto_id,pe.empresa_id,b.id AS sede_id FROM puesto_empresa pe
 JOIN empresas co ON co.id=pe.empresa_id AND co.activa
 LEFT JOIN puesto_sede ps ON ps.puesto_id=pe.puesto_id AND ps.empresa_id=pe.empresa_id
 LEFT JOIN sedes b ON b.id=ps.sede_id AND b.activa
 WHERE ps.sede_id IS NULL OR b.id IS NOT NULL`

// A vacancy may remain in an inactive catalog, but it cannot receive a new assignment or delegation.
const EnabledPosition = `SELECT p.id FROM puestos p
 JOIN cargos c ON c.id=p.cargo_id AND c.activo
 JOIN areas ar ON ar.id=c.area_id AND ar.activo
 LEFT JOIN departamentos d ON d.id=c.departamento_id
 WHERE p.activo AND coalesce(d.activo,true)
 AND (p.empresa_id IS NULL OR EXISTS(SELECT 1 FROM empresas WHERE id=p.empresa_id AND activa))
 AND (p.sede_id IS NULL OR EXISTS(SELECT 1 FROM sedes s JOIN sede_area sa ON sa.sede_id=s.id
     JOIN empresas e ON e.id=s.empresa_id AND e.activa
     WHERE s.id=p.sede_id AND s.activa AND sa.activo AND sa.area_id=c.area_id))
 AND (p.cobertura='grupo' OR EXISTS(SELECT 1 FROM (` + activeCoverage + `) cov WHERE cov.puesto_id=p.id))`

func UpdateCatalog[T models.Company | models.Branch | models.Area | models.Department | models.JobTitle](ctx context.Context, item *T, values db.Values) error {
	if values["activo"] != false && values["activa"] != false {
		return model.Update(ctx, item, values)
	}
	return db.Transaction(ctx, func(ctx context.Context) error {
		if _, err := db.Exec(ctx, StructureLock); err != nil {
			return err
		}
		var id int64
		var dependency string
		extra := "false"
		switch v := any(item).(type) {
		case *models.Company:
			id = v.ID
			dependency = `p.empresa_id=x.id OR s.empresa_id=x.id OR
			 (p.cobertura <> 'grupo' AND EXISTS(SELECT 1 FROM puesto_empresa WHERE puesto_id=p.id AND empresa_id=x.id)
			  AND NOT EXISTS(SELECT 1 FROM coverage WHERE puesto_id=p.id AND empresa_id<>x.id))`
			extra = `EXISTS(SELECT 1 FROM vinculaciones_laborales WHERE empresa_id=x.id AND fecha_retiro IS NULL)
			 OR EXISTS(SELECT 1 FROM apoyos_temporales a JOIN sedes b ON b.id IN (a.sede_origen_id,a.sede_destino_id)
			           WHERE b.empresa_id=x.id AND a.activo AND a.fin>now())`
		case *models.Branch:
			id, dependency = v.ID, `p.sede_id=x.id OR (p.cobertura <> 'grupo'
 AND EXISTS(SELECT 1 FROM coverage WHERE puesto_id=p.id AND sede_id=x.id)
 AND NOT EXISTS(SELECT 1 FROM coverage WHERE puesto_id=p.id AND sede_id IS DISTINCT FROM x.id))`
			extra = `EXISTS(SELECT 1 FROM apoyos_temporales WHERE x.id IN (sede_origen_id,sede_destino_id) AND activo AND fin>now())`
		case *models.Area:
			id, dependency = v.ID, "c.area_id=x.id"
		case *models.Department:
			id, dependency = v.ID, "c.departamento_id=x.id"
		case *models.JobTitle:
			id, dependency = v.ID, "c.id=x.id"
		}
		busy, err := db.SelectOne[bool](ctx, `WITH coverage AS (`+activeCoverage+`) SELECT (`+extra+`) OR EXISTS(
		 SELECT 1 FROM puestos p JOIN cargos c ON c.id=p.cargo_id LEFT JOIN sedes s ON s.id=p.sede_id
		 WHERE (`+dependency+`) AND (
		  EXISTS(SELECT 1 FROM asignaciones WHERE puesto_id=p.id AND activo AND (fecha_fin IS NULL OR fecha_fin >= (now() AT TIME ZONE 'America/Bogota')::date))
		  OR EXISTS(SELECT 1 FROM encargos_temporales WHERE puesto_destino_id=p.id AND activo AND fin>now())
		 )) FROM (SELECT ?::bigint AS id) x`, id)
		if err != nil {
			return err
		}
		if busy {
			return ErrInUse
		}
		return model.Update(ctx, item, values)
	})
}

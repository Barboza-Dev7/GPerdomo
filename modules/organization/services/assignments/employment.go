package assignments

import (
	"context"

	"go.laravel.com/db"
)

func (c Change) hire(ctx context.Context) error {
	if !valid(c.Start) || c.Start > c.today {
		return Invalid("Indica una fecha de ingreso hasta hoy.")
	}
	if err := require(ctx, "Selecciona una empresa activa y revisa que no exista otra vinculación en el periodo.", `EXISTS(SELECT 1 FROM empresas WHERE id=? AND activa)
AND NOT EXISTS(SELECT 1 FROM vinculaciones_laborales WHERE empleado_id=? AND (fecha_retiro IS NULL OR fecha_retiro>?::date))`, c.Company, c.Employee, c.Start); err != nil {
		return err
	}
	_, err := db.Exec(ctx, "INSERT INTO vinculaciones_laborales(empleado_id,empresa_id,fecha_ingreso,creado_por_id) VALUES(?,?,?,?)", c.Employee, c.Company, c.Start, c.Author)
	return err
}

func (c Change) leave(ctx context.Context) error {
	if !valid(c.Start) || c.Start > c.today || c.Reason == "" {
		return Invalid("Indica el primer día fuera de la empresa hasta hoy y el motivo.")
	}
	if err := require(ctx, "Revisa la vinculación. El retiro debe ser posterior al ingreso.", `EXISTS(SELECT 1 FROM vinculaciones_laborales WHERE empleado_id=? AND id=? AND fecha_retiro IS NULL AND fecha_ingreso<?::date)`, c.Employee, c.ID, c.Start); err != nil {
		return err
	}
	rows, err := db.Select[Period](ctx, periodSQL+" WHERE a.empleado_id=? AND a.activo AND (a.fecha_fin IS NULL OR a.fecha_fin>=?::date)", c.Employee, c.Start)
	if err != nil {
		return err
	}
	for _, a := range rows {
		if err := c.close(ctx, a, c.Start, a.Start >= c.Start); err != nil {
			return err
		}
	}
	for _, table := range movementTables {
		if _, err := db.Exec(ctx, `UPDATE `+table+` SET activo=inicio<cut,fin_original=coalesce(fin_original,fin),fin=CASE WHEN inicio<cut THEN cut ELSE fin END,cancelado_por_id=?,updated_at=now()
FROM (SELECT ?::date::timestamp AT TIME ZONE 'America/Bogota' cut) d WHERE empleado_id=? AND activo AND fin>cut`, c.Author, c.Start, c.Employee); err != nil {
			return err
		}
	}
	_, err = db.Exec(ctx, "UPDATE vinculaciones_laborales SET fecha_retiro=?,motivo_retiro=?,retirado_por_id=?,updated_at=now() WHERE id=?", c.Start, c.Reason, c.Author, c.ID)
	return err
}

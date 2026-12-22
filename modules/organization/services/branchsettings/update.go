package branchsettings

import (
	"context"
	"errors"

	"go.laravel.com/db"

	requests "app/modules/organization/requests/branchsettings"
)

var ErrAreas = errors.New("invalid branch areas")
var ErrBrands = errors.New("invalid branch brands")

func Update(ctx context.Context, branchID int64, form requests.Save) error {
	return db.Transaction(ctx, func(ctx context.Context) error {
		if _, err := db.SelectOne[int64](ctx, "SELECT id FROM sedes WHERE id = ? FOR UPDATE", branchID); err != nil {
			return err
		}
		areas, err := db.Select[int64](ctx, "SELECT id FROM areas WHERE activo ORDER BY id FOR SHARE")
		if err != nil {
			return err
		}
		if err := syncSelection(ctx, branchID, "sede_area", "area_id", "areas", areas, form.Areas, ErrAreas); err != nil {
			return err
		}
		brands, err := db.Select[int64](ctx, "SELECT id FROM marcas WHERE activa ORDER BY id FOR SHARE")
		if err != nil {
			return err
		}
		return syncSelection(ctx, branchID, "sede_marca", "marca_id", "marcas", brands, form.Brands, ErrBrands)
	})
}

// Only catalog entries that are currently active can change their association.
func syncSelection(ctx context.Context, branchID int64, table, column, catalog string, active, selected []int64, invalid error) error {
	wanted := make(map[int64]bool, len(selected))
	for _, id := range selected {
		wanted[id] = true
	}
	var unselected []int64
	for _, id := range active {
		if !wanted[id] {
			unselected = append(unselected, id)
		}
	}
	if len(active)-len(unselected) != len(selected) {
		return invalid
	}
	if len(unselected) > 0 {
		_, err := db.Exec(ctx, "UPDATE "+table+" SET activo = false, updated_at = CURRENT_TIMESTAMP WHERE sede_id = ? AND activo AND "+column+" IN (?)", branchID, db.In(unselected))
		if err != nil {
			return err
		}
	}
	if len(selected) == 0 {
		return nil
	}
	_, err := db.Exec(ctx, `INSERT INTO `+table+` (sede_id, `+column+`, activo, created_at, updated_at)
        SELECT ?, id, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP FROM `+catalog+` WHERE id IN (?)
        ON CONFLICT (sede_id, `+column+`) DO UPDATE SET activo = true, updated_at = CURRENT_TIMESTAMP
        WHERE NOT `+table+`.activo`, branchID, db.In(selected))
	return err
}

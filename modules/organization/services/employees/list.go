package employees

import (
	"context"
	"strconv"

	"go.laravel.com/db"

	"app/modules/organization/models"
)

type Row struct {
	ID                 int64  `json:"id"`
	DocumentNumber     string `json:"document_number"`
	Name               string `json:"name"`
	PhotoURL           string `json:"photo_url,omitempty"`
	Active             *bool  `json:"active"`
	PhotoVersion       int64  `json:"photo_version,omitzero"`
	CurrentAssignments int    `json:"current_assignments"`
}

func List(ctx context.Context) ([]Row, error) {
	employees, err := db.Select[models.Employee](ctx, `SELECT id, numero_documento, nombres, apellidos, foto, activo, updated_at
		FROM empleados ORDER BY nombres, apellidos, id`)
	if err != nil {
		return nil, err
	}
	rows := make([]Row, 0, len(employees))
	for _, employee := range employees {
		rows = append(rows, RowFor(employee))
	}
	return rows, nil
}

func RowFor(employee models.Employee) Row {
	item := Row{
		ID:             employee.ID,
		DocumentNumber: employee.DocumentNumber,
		Name:           employee.FirstNames + " " + employee.LastNames,
		Active:         employee.Active,
	}
	if employee.Photo != nil {
		if employee.UpdatedAt != nil {
			item.PhotoVersion = employee.UpdatedAt.UnixMicro()
		}
		item.PhotoURL = "/organizacion/empleados/" + strconv.FormatInt(employee.ID, 10) + "/foto"
	}
	return item
}

package employees

import (
	"strconv"

	"go.laravel.com/db"
	"go.laravel.com/inertia"
	"go.laravel.com/web"

	"app/modules/organization/models"
)

type row struct {
	ID                 int64  `json:"id"`
	DocumentNumber     string `json:"document_number"`
	Name               string `json:"name"`
	PhotoURL           string `json:"photo_url,omitempty"`
	Active             *bool  `json:"active"`
	PhotoVersion       int64  `json:"photo_version,omitzero"`
	CurrentAssignments int    `json:"current_assignments"`
}

func Index(r *web.Request) *web.Response {
	employees, err := db.Select[models.Employee](r, `SELECT id, numero_documento, nombres, apellidos, foto, activo, updated_at
		FROM empleados ORDER BY nombres, apellidos, id`)
	if err != nil {
		return web.Fail(err)
	}
	rows := make([]row, 0, len(employees))
	for _, employee := range employees {
		item := row{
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
		rows = append(rows, item)
	}
	return inertia.Render("organization/employees/Index", inertia.Props{"employees": rows})
}

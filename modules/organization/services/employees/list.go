package employees

import (
	"context"
	"strconv"

	"go.laravel.com/db"

	"app/modules/organization/models"
)

type Row struct {
	ID                 int64   `json:"id"`
	DocumentNumber     string  `json:"document_number"`
	Name               string  `json:"name"`
	PhotoURL           string  `json:"photo_url,omitempty"`
	Active             *bool   `json:"active"`
	PhotoVersion       int64   `json:"photo_version,omitzero"`
	Position           string  `json:"position,omitempty"`
	JobTitle           string  `json:"job_title,omitempty"`
	Company            string  `json:"company,omitempty"`
	Branch             string  `json:"branch,omitempty"`
	Primary            bool    `json:"primary,omitempty"`
	Positions          []int64 `json:"positions,omitempty"`
	CurrentAssignments int     `json:"current_assignments"`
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
	current, err := db.Select[struct {
		Employee int64
		ID       int64
		Name     string
		Title    string
		Company  string
		Branch   string
		Main     bool
	}](ctx, `SELECT a.empleado_id AS employee,p.id,p.nombre AS name,c.nombre AS title,
coalesce(e.razon_social,CASE WHEN p.cobertura='grupo' THEN 'Todo el grupo' ELSE 'Varias empresas' END) AS company,
coalesce(s.nombre,'Corporativo') AS branch,a.principal AS main
FROM asignaciones a JOIN puestos p ON p.id=a.puesto_id JOIN cargos c ON c.id=p.cargo_id
LEFT JOIN empresas e ON e.id=p.empresa_id LEFT JOIN sedes s ON s.id=p.sede_id
WHERE a.activo AND daterange(a.fecha_inicio,a.fecha_fin,'[]') @> (now() AT TIME ZONE 'America/Bogota')::date`)
	if err != nil {
		return nil, err
	}
	index := map[int64]*Row{}
	for i := range rows {
		index[rows[i].ID] = &rows[i]
	}
	for _, a := range current {
		r := index[a.Employee]
		if r == nil || r.Active == nil || !*r.Active {
			continue
		}
		r.CurrentAssignments++
		r.Positions = append(r.Positions, a.ID)
		if a.Main {
			r.Primary = true
			r.Position = a.Name
			r.JobTitle = a.Title
			r.Company = a.Company
			r.Branch = a.Branch
		}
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

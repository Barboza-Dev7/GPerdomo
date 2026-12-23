package positions

import (
	"context"

	"go.laravel.com/db"
	"go.laravel.com/model"

	"app/modules/organization/models"
)

type Reservation struct {
	ID      int64  `json:"-"`
	Start   string `json:"start"`
	End     string `json:"end"`
	Name    string `json:"name"`
	Current bool   `json:"current"`
}
type Record struct {
	Reservations []Reservation `json:"reservations,omitempty"`
	models.Position
	Companies []int64 `json:"companies"`
	Branches  []int64 `json:"branches"`
}

type Company struct {
	ID     int64  `json:"id"`
	Name   string `json:"name"`
	Active bool   `json:"active"`
}
type Branch struct {
	ID        int64  `json:"id"`
	CompanyID int64  `json:"company_id" db:"empresa_id"`
	Name      string `json:"name"`
	Active    bool   `json:"active"`
}
type JobTitle struct {
	ID           int64   `json:"id"`
	Name         string  `json:"name"`
	AreaID       int64   `json:"area_id" db:"area_id"`
	Area         string  `json:"area"`
	DepartmentID *int64  `json:"department_id" db:"departamento_id"`
	Department   *string `json:"department"`
	Active       bool    `json:"active"`
}
type BranchArea struct {
	BranchID int64 `json:"branch_id" db:"sede_id"`
	AreaID   int64 `json:"area_id" db:"area_id"`
}

type Catalog struct {
	Positions   []Record     `json:"positions"`
	Companies   []Company    `json:"companies"`
	Branches    []Branch     `json:"branches"`
	JobTitles   []JobTitle   `json:"job_titles"`
	BranchAreas []BranchArea `json:"branch_areas"`
}

func Load(ctx context.Context) (Catalog, error) {
	var c Catalog
	rows, err := model.Query[models.Position]().OrderBy("nombre").OrderBy("id").Get(ctx)
	if err != nil {
		return c, err
	}
	byID := make(map[int64]*Record, len(rows))
	c.Positions = make([]Record, len(rows))
	for i, p := range rows {
		c.Positions[i] = Record{Position: p, Companies: []int64{}, Branches: []int64{}}
		byID[p.ID] = &c.Positions[i]
	}
	type link struct {
		PositionID int64  `db:"puesto_id"`
		CompanyID  int64  `db:"empresa_id"`
		BranchID   *int64 `db:"sede_id"`
	}
	links, err := db.Select[link](ctx, `SELECT puesto_id,empresa_id,sede_id FROM puesto_empresa LEFT JOIN puesto_sede USING (puesto_id,empresa_id) ORDER BY puesto_id,empresa_id,sede_id`)
	if err != nil {
		return c, err
	}
	for _, l := range links {
		p := byID[l.PositionID]
		if p == nil {
			continue
		}
		if len(p.Companies) == 0 || p.Companies[len(p.Companies)-1] != l.CompanyID {
			p.Companies = append(p.Companies, l.CompanyID)
		}
		if l.BranchID != nil {
			p.Branches = append(p.Branches, *l.BranchID)
		}
	}
	c.Companies, err = db.Select[Company](ctx, "SELECT id,razon_social AS name,activa AS active FROM empresas ORDER BY razon_social")
	if err != nil {
		return c, err
	}
	c.Branches, err = db.Select[Branch](ctx, "SELECT id,empresa_id,nombre AS name,activa AS active FROM sedes ORDER BY nombre")
	if err != nil {
		return c, err
	}
	c.JobTitles, err = db.Select[JobTitle](ctx, `SELECT c.id,c.nombre AS name,c.area_id,c.departamento_id,a.nombre AS area,d.nombre AS department,
 (c.activo AND a.activo AND COALESCE(d.activo,true)) AS active
 FROM cargos c JOIN areas a ON a.id=c.area_id LEFT JOIN departamentos d ON d.id=c.departamento_id ORDER BY c.nombre,c.id`)
	if err != nil {
		return c, err
	}
	c.BranchAreas, err = db.Select[BranchArea](ctx, "SELECT sede_id,area_id FROM sede_area WHERE activo")
	return c, err
}
func WithReservations(ctx context.Context) (Catalog, error) {
	c, err := Load(ctx)
	if err != nil {
		return c, err
	}
	byID := map[int64]*Record{}
	for i := range c.Positions {
		byID[c.Positions[i].ID] = &c.Positions[i]
	}
	reservations, err := db.Select[Reservation](ctx, `SELECT a.puesto_id AS id,a.fecha_inicio::text AS start,coalesce(a.fecha_fin::text,'') AS "end",e.nombres||' '||e.apellidos AS name,
a.fecha_inicio<=(now() AT TIME ZONE 'America/Bogota')::date AS "current"
FROM asignaciones a JOIN empleados e ON e.id=a.empleado_id AND e.activo WHERE a.activo AND (a.fecha_fin IS NULL OR a.fecha_fin>=(now() AT TIME ZONE 'America/Bogota')::date) ORDER BY a.fecha_inicio`)
	if err != nil {
		return c, err
	}
	for _, r := range reservations {
		if p := byID[r.ID]; p != nil {
			p.Reservations = append(p.Reservations, r)
		}
	}

	return c, nil
}

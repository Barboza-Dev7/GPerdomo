package assignments

import (
	"context"

	"go.laravel.com/db"
)

type Staff struct {
	ID       int64  `json:"id"`
	Base     bool   `json:"base"`
	Covered  bool   `json:"covered"`
	Title    string `json:"title"`
	Employee int64  `json:"employee"`
	Name     string `json:"name"`
	Position string `json:"position"`
	Status   string `json:"status"`
}

func BranchStaff(ctx context.Context, id int64) ([]Staff, error) {
	return db.Select[Staff](ctx, `WITH relevant AS (
 SELECT p.id,p.nombre,coalesce(p.sede_id=s.id,false) AS base,c.nombre AS title,
 (p.cobertura='grupo' OR EXISTS(
 SELECT 1 FROM puesto_empresa pe WHERE pe.puesto_id=p.id AND pe.empresa_id=s.empresa_id AND
 (NOT EXISTS(SELECT 1 FROM puesto_sede ps WHERE ps.puesto_id=p.id AND ps.empresa_id=s.empresa_id)
 OR EXISTS(SELECT 1 FROM puesto_sede ps WHERE ps.puesto_id=p.id AND ps.sede_id=s.id)))) AS covered
 FROM puestos p JOIN cargos c ON c.id=p.cargo_id JOIN sedes s ON s.id=? WHERE p.activo
)
SELECT p.id,p.base,p.covered,p.title,coalesce(e.id,0) employee,coalesce(e.nombres||' '||e.apellidos,'') AS name,p.nombre AS position,
CASE WHEN e.id IS NULL THEN 'Vacante'
WHEN t.sede_destino_id=? THEN 'Apoyo recibido'
WHEN t.sede_origen_id=? THEN 'Apoyo enviado'
WHEN x.id IS NOT NULL THEN 'Ausente'
WHEN p.base THEN 'Plantilla' ELSE 'Cobertura' END status
FROM relevant p
LEFT JOIN asignaciones a ON a.puesto_id=p.id AND a.activo AND daterange(a.fecha_inicio,a.fecha_fin,'[]') @> (now() AT TIME ZONE 'America/Bogota')::date
LEFT JOIN empleados e ON e.id=a.empleado_id AND e.activo
LEFT JOIN apoyos_temporales t ON t.asignacion_id=a.id AND t.activo AND t.inicio<=now() AND t.fin>now()
LEFT JOIN ausencias x ON x.empleado_id=e.id AND x.activo AND x.inicio<=now() AND x.fin>now()
WHERE p.covered OR p.base OR ? IN(t.sede_destino_id,t.sede_origen_id)
ORDER BY status,name,p.nombre,p.id`, id, id, id, id)
}

type Node struct {
	ID                 int64  `json:"id"`
	Parent             int64  `json:"parent"`
	Name               string `json:"name"`
	Holder             string `json:"holder"`
	Acting             string `json:"acting"`
	Absent             bool   `json:"absent"`
	SupervisorPosition string `json:"supervisor_position"`
	Supervisor         string `json:"supervisor"`
	HolderID           int64  `json:"-" db:"holder_id"`
	ActingID           int64  `json:"-" db:"acting_id"`
}

func Chart(ctx context.Context) ([]Node, error) {
	nodes, err := db.Select[Node](ctx, `SELECT p.id,coalesce(p.puesto_superior_id,0) AS parent,p.nombre AS name,
coalesce(e.id,0) holder_id,coalesce(e.nombres||' '||e.apellidos,'') holder,
coalesce(d.id,0) acting_id,coalesce(d.nombres||' '||d.apellidos,'') acting,x.id IS NOT NULL absent
FROM puestos p
LEFT JOIN asignaciones a ON a.puesto_id=p.id AND a.activo AND daterange(a.fecha_inicio,a.fecha_fin,'[]') @> (now() AT TIME ZONE 'America/Bogota')::date
LEFT JOIN empleados e ON e.id=a.empleado_id AND e.activo
LEFT JOIN ausencias x ON x.empleado_id=e.id AND x.activo AND x.inicio<=now() AND x.fin>now()
LEFT JOIN encargos_temporales t ON t.puesto_destino_id=p.id AND t.activo AND t.inicio<=now() AND t.fin>now()
LEFT JOIN empleados d ON d.id=t.empleado_id AND d.activo
WHERE p.activo ORDER BY p.nombre,p.id`)
	if err != nil {
		return nil, err
	}
	byID := map[int64]Node{}
	for _, n := range nodes {
		byID[n.ID] = n
	}
	for i, n := range nodes {
		seen := map[int64]bool{n.ID: true}
		for id := n.Parent; id != 0 && !seen[id]; {
			seen[id] = true
			p := byID[id]
			if p.ActingID != 0 && p.ActingID != n.HolderID && p.ActingID != n.ActingID {
				nodes[i].SupervisorPosition = p.Name
				nodes[i].Supervisor = p.Acting
				break
			}
			if !p.Absent && p.HolderID != 0 && p.HolderID != n.HolderID && p.HolderID != n.ActingID {
				nodes[i].SupervisorPosition = p.Name
				nodes[i].Supervisor = p.Holder
				break
			}
			id = p.Parent
		}
	}
	return nodes, nil
}

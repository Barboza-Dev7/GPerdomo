package assignments

import (
	"context"

	"go.laravel.com/db"
)

type Employment struct {
	ID      int64  `json:"id"`
	Company string `json:"company"`
	Start   string `json:"start"`
	End     string `json:"end"`
	Reason  string `json:"reason"`
}
type Movement struct {
	ID     int64  `json:"id"`
	Kind   string `json:"kind"`
	Name   string `json:"name"`
	Start  string `json:"start"`
	End    string `json:"end"`
	Reason string `json:"reason"`
	Status string `json:"status"`
}

type History struct {
	Jobs      []Employment `json:"jobs"`
	Periods   []Period     `json:"periods"`
	Movements []Movement   `json:"movements"`
	Today     string       `json:"today"`
}

func Load(ctx context.Context, id int64) (History, error) {
	var h History
	date, err := db.Select[struct{ Today string }](ctx, "SELECT (now() AT TIME ZONE 'America/Bogota')::date::text AS today")
	if err != nil {
		return h, err
	}
	h.Today = date[0].Today
	h.Jobs, err = db.Select[Employment](ctx, `SELECT v.id,e.razon_social AS company,fecha_ingreso::text AS start,coalesce(fecha_retiro::text,'') AS "end",coalesce(motivo_retiro,'') AS reason FROM vinculaciones_laborales v JOIN empresas e ON e.id=v.empresa_id WHERE empleado_id=? ORDER BY fecha_ingreso DESC`, id)
	if err != nil {
		return h, err
	}
	h.Periods, err = db.Select[Period](ctx, periodSQL+" WHERE a.empleado_id=? ORDER BY a.fecha_inicio DESC,a.id DESC", id)
	if err != nil {
		return h, err
	}
	h.Movements, err = db.Select[Movement](ctx, `SELECT id,kind,name,to_char(inicio AT TIME ZONE 'America/Bogota','YYYY-MM-DD HH24:MI') AS start,to_char(fin AT TIME ZONE 'America/Bogota','YYYY-MM-DD HH24:MI') AS "end",motivo AS reason,
CASE WHEN NOT activo THEN 'Cancelado' WHEN fin<=now() THEN 'Finalizado' WHEN inicio>now() THEN 'Programado' ELSE 'Vigente' END AS status FROM (
SELECT id,'ausencias' kind,tipo AS name,inicio,fin,motivo,activo FROM ausencias WHERE empleado_id=?
UNION ALL SELECT t.id,'apoyos',o.nombre||' → '||s.nombre,t.inicio,t.fin,t.motivo,t.activo FROM apoyos_temporales t JOIN sedes s ON s.id=t.sede_destino_id JOIN sedes o ON o.id=t.sede_origen_id WHERE t.empleado_id=?
UNION ALL SELECT t.id,'encargos',p.nombre,t.inicio,t.fin,t.motivo,t.activo FROM encargos_temporales t JOIN puestos p ON p.id=t.puesto_destino_id WHERE t.empleado_id=?
) m ORDER BY inicio DESC`, id, id, id)
	return h, err
}

package positions

import (
	"context"

	"go.laravel.com/db"
)

type Occupation struct {
	ID        int64  `json:"id"`
	Employee  int64  `json:"employee"`
	Name      string `json:"name"`
	Start     string `json:"start"`
	End       string `json:"end"`
	Status    string `json:"status"`
	Main      bool   `json:"main"`
	Temporary bool   `json:"temporary"`
}

type Event struct {
	ID       int64  `json:"id"`
	Kind     string `json:"kind"`
	At       string `json:"at"`
	Author   string `json:"author"`
	Reason   string `json:"reason"`
	Previous string `json:"previous"`
	Parent   string `json:"parent"`
}

func Occupations(ctx context.Context, id int64) ([]Occupation, error) {
	return db.Select[Occupation](ctx, `SELECT a.id,e.id AS employee,e.nombres||' '||e.apellidos AS name,
a.fecha_inicio::text AS start,coalesce(a.fecha_fin::text,'') AS "end",a.principal AS main,a.temporal AS temporary,
CASE WHEN NOT a.activo THEN 'Anulada'
WHEN a.fecha_fin<(now() AT TIME ZONE 'America/Bogota')::date THEN 'Finalizada'
WHEN a.fecha_inicio>(now() AT TIME ZONE 'America/Bogota')::date THEN 'Programada'
ELSE 'Vigente' END AS status
FROM asignaciones a JOIN empleados e ON e.id=a.empleado_id WHERE a.puesto_id=? ORDER BY a.fecha_inicio DESC,a.id DESC`, id)
}

func Events(ctx context.Context, id int64) ([]Event, error) {
	return db.Select[Event](ctx, `SELECT ev.id,ev.tipo AS kind,to_char(ev.created_at,'YYYY-MM-DD HH24:MI') AS at,
coalesce(u.name,'Sistema') AS author,coalesce(ev.datos->>'motivo','') AS reason,
coalesce(old.nombre,'') AS previous,coalesce(p.nombre,'') AS parent
FROM puesto_eventos ev LEFT JOIN users u ON ev.usuario_id=u.id
LEFT JOIN puestos old ON old.id=(ev.datos->'antes'->>'parent_id')::bigint
LEFT JOIN puestos p ON p.id=(ev.datos->'despues'->>'parent_id')::bigint
WHERE ev.puesto_id=? ORDER BY ev.created_at DESC,ev.id DESC`, id)
}

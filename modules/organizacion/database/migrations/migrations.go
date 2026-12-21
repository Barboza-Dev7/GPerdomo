package migrations

import "go.laravel.com/db"

var All = []db.Migration{
	{Name: "2026_12_21_160713_create_empresas_table", Run: createEmpresasTable},
}

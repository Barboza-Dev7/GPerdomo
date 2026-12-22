package migrations

import "go.laravel.com/db"

var All = []db.Migration{
	{Name: "2026_12_21_160713_create_empresas_table", Run: createCompaniesTable},
	{Name: "2026_12_21_172242_create_marcas_table", Run: createBrandsTable},
	{Name: "2026_12_21_235500_create_sedes_table", Run: createBranchesTable},
	{Name: "2026_12_22_090000_create_areas_table", Run: createAreasTable},
	{Name: "2026_12_22_103000_create_departamentos_table", Run: createDepartmentsTable},
}

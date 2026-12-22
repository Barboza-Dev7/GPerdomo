package migrations

import "go.laravel.com/db"

var All = []db.Migration{
	{Name: "2026_12_21_160713_create_empresas_table", Run: createCompaniesTable},
	{Name: "2026_12_21_172242_create_marcas_table", Run: createBrandsTable},
	{Name: "2026_12_21_235500_create_sedes_table", Run: createBranchesTable},
	{Name: "2026_12_22_090000_create_areas_table", Run: createAreasTable},
	{Name: "2026_12_22_103000_create_departamentos_table", Run: createDepartmentsTable},
	{Name: "2026_12_22_110001_create_sede_area_table", Run: createBranchAreaTable},
	{Name: "2026_12_22_110002_create_sede_marca_table", Run: createBranchBrandTable},
	{Name: "2026_12_22_120000_create_cargos_table", Run: createJobTitlesTable},
	{Name: "2026_12_22_130000_create_puestos_table", Run: createPositionsTable},
	{Name: "2026_12_22_140000_create_empleados_table", Run: createEmployeesTable},
	{Name: "2026_12_22_150000_create_vinculaciones_laborales_table", Run: createEmploymentsTable},
	{Name: "2026_12_22_150100_create_asignaciones_table", Run: createAssignmentsTable},
	{Name: "2026_12_22_150200_create_ausencias_table", Run: createAbsencesTable},
	{Name: "2026_12_22_150300_create_apoyos_temporales_table", Run: createSupportsTable},
	{Name: "2026_12_22_150400_create_encargos_temporales_table", Run: createDelegationsTable},
}

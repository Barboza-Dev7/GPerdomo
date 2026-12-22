package routes

import (
	"go.laravel.com/auth"
	"go.laravel.com/config"
	"go.laravel.com/routing"

	"app/modules/organization/handlers/areas"
	"app/modules/organization/handlers/assignments"
	"app/modules/organization/handlers/branches"
	"app/modules/organization/handlers/branchsettings"
	"app/modules/organization/handlers/brands"
	"app/modules/organization/handlers/chart"
	"app/modules/organization/handlers/companies"
	"app/modules/organization/handlers/departments"
	"app/modules/organization/handlers/employeeassignments"
	"app/modules/organization/handlers/employeephotos"
	"app/modules/organization/handlers/employees"
	"app/modules/organization/handlers/jobtitles"
	"app/modules/organization/handlers/logos"
	"app/modules/organization/handlers/organization"
	"app/modules/organization/handlers/photos"
	"app/modules/organization/handlers/positions"
)

func Web(route *routing.Router, cfg *config.Config) {
	route.Middleware(auth.Authenticate{}).Group(func(route *routing.Router) {
		route.Get("/organizacion/organigrama", chart.Index).Name("organization.chart.index")
		route.Get("/organizacion", organization.Index).Name("organization.index")
		route.Get("/organizacion/asignaciones", assignments.Index).Name("organization.assignments.index")
		route.Get("/organizacion/empleados/{employee}/asignaciones", employeeassignments.Index).Name("organization.employees.assignments.index")
		route.Post("/organizacion/empleados/{employee}/vinculaciones", employeeassignments.Store("vinculaciones")).Name("organization.employees.employments.store")
		route.Post("/organizacion/empleados/{employee}/vinculaciones/{record}/retiros", employeeassignments.Store("retiros")).Name("organization.employees.departures.store")
		route.Post("/organizacion/empleados/{employee}/asignaciones", employeeassignments.Store("asignaciones")).Name("organization.employees.assignments.store")
		route.Put("/organizacion/empleados/{employee}/asignaciones/{record}", employeeassignments.Store("editar")).Name("organization.employees.changes.update")
		route.Post("/organizacion/empleados/{employee}/asignaciones/{record}/principal", employeeassignments.Store("principal")).Name("organization.employees.promotions.store")
		route.Post("/organizacion/empleados/{employee}/asignaciones/{record}/traslados", employeeassignments.Store("traslados")).Name("organization.employees.transfers.store")
		route.Post("/organizacion/empleados/{employee}/asignaciones/{record}/reversiones", employeeassignments.Store("reversiones")).Name("organization.employees.reversals.store")
		route.Post("/organizacion/empleados/{employee}/asignaciones/{record}/anulaciones", employeeassignments.Store("anulaciones")).Name("organization.employees.annulments.store")
		route.Post("/organizacion/empleados/{employee}/asignaciones/{record}/finalizaciones", employeeassignments.Store("finalizaciones")).Name("organization.employees.closures.store")
		route.Post("/organizacion/empleados/{employee}/apoyos", employeeassignments.Store("apoyos")).Name("organization.employees.supports.store")
		route.Post("/organizacion/empleados/{employee}/ausencias", employeeassignments.Store("ausencias")).Name("organization.employees.absences.store")
		route.Post("/organizacion/empleados/{employee}/encargos", employeeassignments.Store("encargos")).Name("organization.employees.delegations.store")
		route.Post("/organizacion/empleados/{employee}/movimientos/{record}/cancelaciones", employeeassignments.Store("cancelaciones")).Name("organization.employees.cancellations.store")
		route.Get("/organizacion/empleados", employees.Index).Name("organization.employees.index")
		route.Post("/organizacion/empleados", employees.Store).Name("organization.employees.store")
		route.Get("/organizacion/empleados/{employee}/editar", employees.Edit).Name("organization.employees.edit")
		route.Put("/organizacion/empleados/{employee}", employees.Update).Name("organization.employees.update")
		route.Get("/organizacion/empleados/{employee}/foto", employeephotos.Show).Name("organization.employees.photo")
		route.Get("/organizacion/puestos", positions.Index).Name("organization.positions.index")
		route.Get("/organizacion/puestos/{position}", positions.Show).Name("organization.positions.show")
		route.Post("/organizacion/puestos", positions.Store).Name("organization.positions.store")
		route.Put("/organizacion/puestos/{position}", positions.Update).Name("organization.positions.update")
		route.Get("/organizacion/cargos", jobtitles.Index).Name("organization.jobtitles.index")
		route.Post("/organizacion/cargos", jobtitles.Store).Name("organization.jobtitles.store")
		route.Put("/organizacion/cargos/{job_title}", jobtitles.Update).Name("organization.jobtitles.update")
		//Rutas Areas y Departamentos
		route.Get("/organizacion/areas-y-departamentos", areas.Index).Name("organization.areas.index")
		route.Post("/organizacion/areas", areas.Store).Name("organization.areas.store")
		route.Put("/organizacion/areas/{area}", areas.Update).Name("organization.areas.update")
		route.Post("/organizacion/areas/{area}/departamentos", departments.Store).Name("organization.departments.store")
		route.Put("/organizacion/areas/{area}/departamentos/{department}", departments.Update).Name("organization.departments.update")
		//Rutas Sedes
		route.Get("/organizacion/sedes", branches.Index).Name("organization.branches.index")
		route.Post("/organizacion/sedes", branches.Store).Name("organization.branches.store")
		route.Get("/organizacion/sedes/{branch}", branches.Show).Name("organization.branches.show")
		route.Get("/organizacion/sedes/{branch}/configuracion", branchsettings.Show).Name("organization.branchsettings.show")
		route.Patch("/organizacion/sedes/{branch}/configuracion", branchsettings.Update).Name("organization.branchsettings.update")
		route.Put("/organizacion/sedes/{branch}", branches.Update).Name("organization.branches.update")
		route.Get("/organizacion/sedes/{branch}/foto", photos.Show).Name("organization.branches.photo")
		//Rutas Marcas
		route.Get("/organizacion/marcas", brands.Index).Name("organization.brands.index")
		route.Post("/organizacion/marcas", brands.Store).Name("organization.brands.store")
		route.Put("/organizacion/marcas/{brand}", brands.Update).Name("organization.brands.update")
		route.Get("/organizacion/marcas/{brand}/logo", logos.ShowBrand).Name("organization.brands.logo")
		//Rutas empresa
		route.Get("/organizacion/empresas", companies.Index).Name("organization.companies.index")
		route.Post("/organizacion/empresas", companies.Store).Name("organization.companies.store")
		route.Put("/organizacion/empresas/{company}", companies.Update).Name("organization.companies.update")
		route.Get("/organizacion/empresas/{company}/logo", logos.ShowCompany).Name("organization.companies.logo")
	})
}

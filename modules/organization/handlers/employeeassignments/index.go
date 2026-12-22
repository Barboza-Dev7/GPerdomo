package employeeassignments

import (
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/modules/organization/models"
	"app/modules/organization/services/assignments"
	"app/modules/organization/services/employees"
	"app/modules/organization/services/positions"
)

func Index(r *web.Request) *web.Response {
	employee, err := model.FromRoute[models.Employee](r)
	if err != nil {
		return web.Fail(err)
	}
	history, err := assignments.Load(r, employee.ID)
	if err != nil {
		return web.Fail(err)
	}
	catalog, err := positions.WithReservations(r)
	if err != nil {
		return web.Fail(err)
	}
	nodes, err := assignments.Chart(r)
	if err != nil {
		return web.Fail(err)
	}
	var params struct {
		Section  string `json:"seccion"`
		New      bool   `json:"nueva"`
		Position int64  `json:"puesto"`
	}
	if err := r.QueryInto(&params); err != nil {
		return web.Fail(err)
	}
	return inertia.Render("organization/assignments/History", inertia.Props{
		"section": params.Section, "nodes": nodes,
		"profile": inertia.Props{"document_type": employee.DocumentType, "first_names": employee.FirstNames, "last_names": employee.LastNames, "phone": employee.Phone, "email": employee.Email},
		"create":  params.New, "position": params.Position, "history": history, "catalog": catalog, "employee": employees.RowFor(employee)})
}

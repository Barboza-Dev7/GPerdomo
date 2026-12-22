package positions

import (
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/modules/organization/models"
	"app/modules/organization/services/assignments"
	"app/modules/organization/services/employees"
	"app/modules/organization/services/positions"
)

func Show(r *web.Request) *web.Response {
	p, err := model.FromRoute[models.Position](r)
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
	people, err := employees.List(r)
	if err != nil {
		return web.Fail(err)
	}
	occupations, err := positions.Occupations(r, p.ID)
	if err != nil {
		return web.Fail(err)
	}
	events, err := positions.Events(r, p.ID)
	if err != nil {
		return web.Fail(err)
	}
	return inertia.Render("organization/positions/Show", inertia.Props{
		"detail": p, "catalog": catalog, "nodes": nodes, "employees": people, "occupations": occupations, "events": events,
	})
}

package chart

import (
	"go.laravel.com/inertia"
	"go.laravel.com/web"

	"app/modules/organization/services/assignments"
)

func Index(r *web.Request) *web.Response {
	nodes, err := assignments.Chart(r)
	if err != nil {
		return web.Fail(err)
	}
	return inertia.Render("organization/chart/Index", inertia.Props{"nodes": nodes})
}

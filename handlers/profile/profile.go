package profile

import (
	"go.laravel.com/inertia"
	"go.laravel.com/web"

	"app/models"
)

func Show(r *web.Request) *web.Response {
	return inertia.Render("Profile", inertia.Props{"email": models.CurrentUser(r).Email})
}

package positions

import (
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/modules/organization/models"
)

func Update(r *web.Request) *web.Response {
	p, err := model.FromRoute[models.Position](r)
	if err != nil {
		return web.Fail(err)
	}
	return save(r, p.ID)
}

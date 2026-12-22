package employees

import (
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/modules/organization/models"
)

func Edit(r *web.Request) *web.Response {
	e, err := model.FromRoute[models.Employee](r)
	if err != nil {
		return web.Fail(err)
	}
	return web.JSON(map[string]any{
		"id": e.ID, "document_type": e.DocumentType, "document_number": e.DocumentNumber,
		"first_names": e.FirstNames, "last_names": e.LastNames, "phone": e.Phone, "email": e.Email,
		"active": e.Active, "has_photo": e.Photo != nil,
	}).WithHeader("Cache-Control", "private, no-store")
}

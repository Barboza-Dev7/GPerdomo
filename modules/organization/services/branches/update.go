package branches

import (
	"context"

	"go.laravel.com/db"

	"app/modules/organization/models"
	requests "app/modules/organization/requests/branches"
	"app/modules/organization/services/positions"
	"app/services/files"
)

func Update(ctx context.Context, branch *models.Branch, form requests.Save) error {
	values := db.Values{
		"empresa_id":   form.CompanyID,
		"nombre":       form.Name,
		"direccion":    form.Address,
		"departamento": form.Department,
		"ciudad":       form.City,
		"telefono":     form.Phone,
	}
	if form.Active != nil {
		values["activa"] = *form.Active
	}
	return files.SavePrivate(ctx, photoDirectory, branch.Photo, form.Photo, form.RemovePhoto, func(path *string) error {
		if form.Photo != nil || form.RemovePhoto {
			values["foto"] = path
		}
		return positions.UpdateCatalog(ctx, branch, values)
	})
}

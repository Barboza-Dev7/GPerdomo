package branches

import (
	"context"

	"go.laravel.com/model"

	"app/modules/organization/models"
	requests "app/modules/organization/requests/branches"
	"app/services/files"
)

const photoDirectory = "organizacion/sedes/fotos"

func Create(ctx context.Context, form requests.Save) error {
	branch := models.Branch{CompanyID: form.CompanyID, Name: form.Name, Department: form.Department, City: form.City, Address: form.Address, Phone: form.Phone, Active: form.Active}
	return files.SavePrivate(ctx, photoDirectory, nil, form.Photo, false, func(path *string) error {
		branch.Photo = path
		return model.Create(ctx, &branch)
	})
}

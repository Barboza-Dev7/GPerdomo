package employees

import (
	"context"

	"go.laravel.com/model"

	"app/modules/organization/models"
	requests "app/modules/organization/requests/employees"
	"app/services/files"
)

const photoDirectory = "organizacion/empleados/fotos"

func Create(ctx context.Context, form requests.Save) error {
	employee := models.Employee{
		DocumentType: form.DocumentType, DocumentNumber: form.DocumentNumber,
		FirstNames: form.FirstNames, LastNames: form.LastNames,
		Phone: form.Phone, Email: form.Email, Active: form.Active,
	}
	return files.SavePrivate(ctx, photoDirectory, nil, form.Photo, false, func(path *string) error {
		employee.Photo = path
		return model.Create(ctx, &employee)
	})
}

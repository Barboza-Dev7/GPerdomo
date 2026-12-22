package employees

import (
	"context"

	"go.laravel.com/db"
	"go.laravel.com/model"

	"app/modules/organization/models"
	requests "app/modules/organization/requests/employees"
	"app/services/files"
)

func Update(ctx context.Context, employee *models.Employee, form requests.Save) error {
	values := db.Values{
		"tipo_documento":   form.DocumentType,
		"numero_documento": form.DocumentNumber,
		"nombres":          form.FirstNames,
		"apellidos":        form.LastNames,
		"telefono":         form.Phone,
		"correo":           form.Email,
		"activo":           *form.Active,
	}
	return files.SavePrivate(ctx, photoDirectory, employee.Photo, form.Photo, form.RemovePhoto, func(path *string) error {
		if form.Photo != nil || form.RemovePhoto {
			values["foto"] = path
		}
		return model.Update(ctx, employee, values)
	})
}

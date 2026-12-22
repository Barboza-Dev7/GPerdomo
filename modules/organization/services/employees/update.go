package employees

import (
	"context"
	"errors"

	"go.laravel.com/db"
	"go.laravel.com/model"

	"app/modules/organization/models"
	requests "app/modules/organization/requests/employees"
	"app/services/files"
)

var ErrEmployment = errors.New("Registra primero el retiro desde el historial laboral.")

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
		return db.Transaction(ctx, func(ctx context.Context) error {
			if !*form.Active {
				if _, err := db.Exec(ctx, "SELECT id FROM empleados WHERE id=? FOR UPDATE", employee.ID); err != nil {
					return err
				}
				rows, err := db.Select[struct{ ID int64 }](ctx, "SELECT id FROM vinculaciones_laborales WHERE empleado_id=? AND fecha_retiro IS NULL", employee.ID)
				if err != nil {
					return err
				}
				if len(rows) > 0 {
					return ErrEmployment
				}
			}
			return model.Update(ctx, employee, values)
		})
	})
}

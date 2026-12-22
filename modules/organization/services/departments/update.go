package departments

import (
	"context"

	"go.laravel.com/db"
	"go.laravel.com/model"

	"app/modules/organization/models"
	requests "app/modules/organization/requests/departments"
)

func Update(ctx context.Context, department *models.Department, form requests.Save) error {
	return model.Update(ctx, department, db.Values{
		"nombre":      form.Name,
		"descripcion": form.Description,
		"activo":      *form.Active,
	})
}

package departments

import (
	"context"

	"go.laravel.com/db"

	"app/modules/organization/models"
	requests "app/modules/organization/requests/departments"
	"app/modules/organization/services/positions"
)

func Update(ctx context.Context, department *models.Department, form requests.Save) error {
	return positions.UpdateCatalog(ctx, department, db.Values{
		"nombre":      form.Name,
		"descripcion": form.Description,
		"activo":      *form.Active,
	})
}

package areas

import (
	"context"

	"go.laravel.com/db"

	"app/modules/organization/models"
	requests "app/modules/organization/requests/areas"
	"app/modules/organization/services/positions"
)

func Update(ctx context.Context, area *models.Area, form requests.Save) error {
	return positions.UpdateCatalog(ctx, area, db.Values{
		"nombre":      form.Name,
		"descripcion": form.Description,
		"activo":      *form.Active,
	})
}

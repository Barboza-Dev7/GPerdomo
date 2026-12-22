package areas

import (
	"context"

	"go.laravel.com/db"
	"go.laravel.com/model"

	"app/modules/organization/models"
	requests "app/modules/organization/requests/areas"
)

func Update(ctx context.Context, area *models.Area, form requests.Save) error {
	return model.Update(ctx, area, db.Values{
		"nombre":      form.Name,
		"descripcion": form.Description,
		"activo":      *form.Active,
	})
}

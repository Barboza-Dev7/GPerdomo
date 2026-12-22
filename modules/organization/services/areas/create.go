package areas

import (
	"context"

	"go.laravel.com/model"

	"app/modules/organization/models"
	requests "app/modules/organization/requests/areas"
)

func Create(ctx context.Context, form requests.Save) error {
	area := models.Area{Name: form.Name, Description: form.Description, Active: form.Active}
	return model.Create(ctx, &area)
}

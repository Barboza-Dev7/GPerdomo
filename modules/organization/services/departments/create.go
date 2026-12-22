package departments

import (
	"context"

	"go.laravel.com/model"

	"app/modules/organization/models"
	requests "app/modules/organization/requests/departments"
)

func Create(ctx context.Context, areaID int64, form requests.Save) error {
	department := models.Department{AreaID: areaID, Name: form.Name, Description: form.Description, Active: form.Active}
	return model.Create(ctx, &department)
}

package jobtitles

import (
	"context"

	"go.laravel.com/db"
	"go.laravel.com/model"

	"app/modules/organization/models"
	requests "app/modules/organization/requests/jobtitles"
)

func Update(ctx context.Context, jobTitle *models.JobTitle, form requests.Save) error {
	return model.Update(ctx, jobTitle, db.Values{
		"area_id":         form.AreaID,
		"departamento_id": form.DepartmentID,
		"nombre":          form.Name,
		"descripcion":     form.Description,
		"activo":          *form.Active,
	})
}

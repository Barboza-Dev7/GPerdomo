package jobtitles

import (
	"context"

	"go.laravel.com/model"

	"app/modules/organization/models"
	requests "app/modules/organization/requests/jobtitles"
)

func Create(ctx context.Context, form requests.Save) error {
	jobTitle := models.JobTitle{AreaID: form.AreaID, DepartmentID: form.DepartmentID, Name: form.Name, Description: form.Description, Active: form.Active}
	return model.Create(ctx, &jobTitle)
}

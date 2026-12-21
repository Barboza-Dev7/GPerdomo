package brands

import (
	"context"

	"go.laravel.com/db"
	"go.laravel.com/model"

	"app/modules/organization/models"
	requests "app/modules/organization/requests/brands"
	"app/services/files"
)

func Update(ctx context.Context, brand *models.Brand, form requests.Save) error {
	values := db.Values{
		"nombre":      normalizedName(form.Name),
		"descripcion": form.Description,
	}
	if form.Active != nil {
		values["activa"] = *form.Active
	}

	return files.SavePrivate(ctx, logoDirectory, brand.Logo, form.Logo, form.RemoveLogo, func(path *string) error {
		if form.Logo != nil || form.RemoveLogo {
			values["logo"] = path
		}
		return model.Update(ctx, brand, values)
	})
}

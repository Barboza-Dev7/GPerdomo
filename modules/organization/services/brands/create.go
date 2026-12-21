package brands

import (
	"context"
	"strings"

	"go.laravel.com/model"

	"app/modules/organization/models"
	requests "app/modules/organization/requests/brands"
	"app/services/files"
)

const logoDirectory = "organizacion/marcas/logos"

func normalizedName(name string) string {
	return strings.Join(strings.Fields(name), " ")
}

func Create(ctx context.Context, form requests.Save) error {
	brand := models.Brand{
		Name:        normalizedName(form.Name),
		Description: form.Description,
		Active:      form.Active,
	}
	return files.SavePrivate(ctx, logoDirectory, nil, form.Logo, false, func(path *string) error {
		brand.Logo = path
		return model.Create(ctx, &brand)
	})
}

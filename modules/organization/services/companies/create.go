package companies

import (
	"context"

	"go.laravel.com/model"

	"app/modules/organization/models"
	requests "app/modules/organization/requests/companies"
	"app/services/files"
)

const logoDirectory = "organizacion/empresas/logos"

func Create(ctx context.Context, form requests.Save) error {
	company := models.Company{
		LegalName: form.LegalName,
		TradeName: form.TradeName,
		NIT:       form.NIT,
		Active:    form.Active,
	}
	return files.SavePrivate(ctx, logoDirectory, nil, form.Logo, false, func(path *string) error {
		company.Logo = path
		return model.Create(ctx, &company)
	})
}

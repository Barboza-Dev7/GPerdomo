package companies

import (
	"context"

	"go.laravel.com/db"

	"app/modules/organization/models"
	requests "app/modules/organization/requests/companies"
	"app/modules/organization/services/positions"
	"app/services/files"
)

func Update(ctx context.Context, company *models.Company, form requests.Save) error {
	values := db.Values{
		"razon_social":     form.LegalName,
		"nombre_comercial": form.TradeName,
		"nit":              form.NIT,
	}
	if form.Active != nil {
		values["activa"] = *form.Active
	}

	return files.SavePrivate(ctx, logoDirectory, company.Logo, form.Logo, form.RemoveLogo, func(path *string) error {
		if form.Logo != nil || form.RemoveLogo {
			values["logo"] = path
		}
		return positions.UpdateCatalog(ctx, company, values)
	})
}

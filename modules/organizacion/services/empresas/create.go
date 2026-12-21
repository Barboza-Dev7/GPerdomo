package empresas

import (
	"context"
	"errors"

	"go.laravel.com/model"
	"go.laravel.com/storage"

	"app/modules/organizacion/models"
	requests "app/modules/organizacion/requests/empresas"
)

const logoDirectory = "organizacion/empresas/logos"

func Create(ctx context.Context, form requests.Save) error {
	empresa := models.Empresa{
		RazonSocial:     form.RazonSocial,
		NombreComercial: form.NombreComercial,
		NIT:             form.NIT,
		Activa:          form.Activa,
	}
	disk := storage.Use("local")
	if form.Logo != nil {
		path, err := form.Logo.Store(ctx, disk, logoDirectory)
		if err != nil {
			return err
		}
		empresa.Logo = &path
	}
	err := model.Create(ctx, &empresa)
	if err != nil && empresa.Logo != nil {
		return errors.Join(err, disk.Delete(context.WithoutCancel(ctx), *empresa.Logo))
	}
	return err
}

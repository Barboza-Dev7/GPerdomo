package empresas

import (
	"context"
	"errors"
	"log/slog"

	"go.laravel.com/db"
	"go.laravel.com/model"
	"go.laravel.com/storage"

	"app/modules/organizacion/models"
	requests "app/modules/organizacion/requests/empresas"
)

func Update(ctx context.Context, empresa *models.Empresa, form requests.Save) error {
	values := db.Values{
		"razon_social":     form.RazonSocial,
		"nombre_comercial": form.NombreComercial,
		"nit":              form.NIT,
	}
	if form.Activa != nil {
		values["activa"] = *form.Activa
	}

	disk := storage.Use("local")
	previous := empresa.Logo
	var uploaded string
	if form.Logo != nil {
		path, err := form.Logo.Store(ctx, disk, logoDirectory)
		if err != nil {
			return err
		}
		uploaded = path
		values["logo"] = path
	} else if form.RemoveLogo {
		values["logo"] = nil
	}

	if err := model.Update(ctx, empresa, values); err != nil {
		if uploaded != "" {
			return errors.Join(err, disk.Delete(context.WithoutCancel(ctx), uploaded))
		}
		return err
	}
	if previous != nil && (uploaded != "" || form.RemoveLogo) && *previous != uploaded {
		if err := disk.Delete(context.WithoutCancel(ctx), *previous); err != nil {
			slog.ErrorContext(ctx, "No se pudo eliminar el logo anterior", "empresa", empresa.ID, "error", err)
		}
	}
	return nil
}

package requests

import (
	"context"
	"image"
	_ "image/jpeg"
	_ "image/png"

	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"
	_ "golang.org/x/image/webp"
)

func Logo(field **web.Upload) rule.FieldRules {
	const invalid = "Selecciona una imagen PNG, JPG o WebP."
	return rule.Field(field,
		rule.Bail,
		rule.Max(2048).Message("El logo debe pesar como máximo 2 MB."),
		rule.Image.Message(invalid),
		rule.Mimes("png", "jpg", "webp").Message(invalid),
		rule.Func(squareLogo),
	)
}

func squareLogo(_ context.Context, field validation.Field) error {
	upload, ok := field.File()
	if !ok {
		return field.Fail("Selecciona una imagen válida.")
	}
	file, err := upload.Open()
	if err != nil {
		return field.Fail("No se pudo leer el logo.")
	}
	defer file.Close()

	size, _, err := image.DecodeConfig(file)
	if err != nil || size.Width <= 0 || size.Height <= 0 {
		return field.Fail("Selecciona una imagen válida.")
	}
	if size.Width != size.Height {
		return field.Fail("El logo debe ser cuadrado (1:1), con el mismo ancho y alto.")
	}
	return nil
}

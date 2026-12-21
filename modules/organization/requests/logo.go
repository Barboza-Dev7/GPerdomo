package requests

import (
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"
)

func Logo(field **web.Upload) rule.FieldRules {
	const invalid = "Selecciona una imagen PNG, JPG o WebP."
	return rule.Field(field,
		rule.Max(2048).Message("El logo debe pesar como máximo 2 MB."),
		rule.Image.Message(invalid),
		rule.Mimes("png", "jpg", "webp").Message(invalid),
	)
}

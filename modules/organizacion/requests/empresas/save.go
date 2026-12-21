package empresas

import (
	"go.laravel.com/model"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/modules/organizacion/models"
)

const DuplicateNIT = "Ya existe una empresa con este NIT."

type Save struct {
	RemoveLogo      bool        `json:"quitar_logo"`
	RazonSocial     string      `json:"razon_social"`
	NombreComercial *string     `json:"nombre_comercial"`
	NIT             string      `json:"nit"`
	Logo            *web.Upload `json:"logo"`
	Activa          *bool       `json:"activa"`
}

func (f *Save) Validate(r *web.Request, current *models.Empresa) error {
	const invalidLogo = "Selecciona una imagen PNG, JPG o WebP."
	unique := model.Unique[models.Empresa]()
	if current != nil {
		unique = unique.Ignore(current)
	}
	return r.ValidateInto(f,
		rule.Field(&f.RazonSocial, rule.Required.Message("Ingresa la razón social."), rule.Max(200).Message("Usa máximo 200 caracteres.")),
		rule.Field(&f.NombreComercial, rule.Max(150).Message("Usa máximo 150 caracteres.")),
		rule.Field(&f.NIT, rule.Required.Message("Ingresa el NIT."), rule.Max(20).Message("Usa máximo 20 caracteres."), unique.Message(DuplicateNIT)),
		rule.Field(&f.Logo, rule.Max(2048).Message("El logo debe pesar como máximo 2 MB."), rule.Image.Message(invalidLogo), rule.Mimes("png", "jpg", "webp").Message(invalidLogo)),
	)
}

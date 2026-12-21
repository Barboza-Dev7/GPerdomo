package brands

import (
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/modules/organization/requests"
)

type Save struct {
	RemoveLogo  bool        `json:"remove_logo"`
	Name        string      `json:"name"`
	Description *string     `json:"description"`
	Logo        *web.Upload `json:"logo"`
	Active      *bool       `json:"active"`
}

func (f *Save) Validate(r *web.Request) error {
	return r.ValidateInto(f,
		rule.Field(&f.Name, rule.Required.Message("Ingresa el nombre de la marca."), rule.Max(100).Message("Usa máximo 100 caracteres.")),
		requests.Logo(&f.Logo),
	)
}

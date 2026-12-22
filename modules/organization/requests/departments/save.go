package departments

import (
	"strings"

	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/modules/organization/requests"
)

type Save struct {
	Name        string  `json:"name"`
	Description *string `json:"description"`
	Active      *bool   `json:"active"`
}

func (f *Save) Validate(r *web.Request) error {
	if err := r.ValidateInto(f,
		rule.Field(&f.Name, rule.Required.Message("Ingresa el nombre del departamento."), rule.Max(100).Message("Usa máximo 100 caracteres.")),
		rule.Field(&f.Active, rule.Required.Message("Selecciona el estado del departamento.")),
	); err != nil {
		return err
	}
	f.Name = strings.ToUpper(strings.Join(strings.Fields(f.Name), " "))
	if f.Description != nil {
		f.Description = requests.FormatDescription(*f.Description)
	}
	return nil
}

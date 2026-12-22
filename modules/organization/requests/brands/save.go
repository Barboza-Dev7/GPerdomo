package brands

import (
	"strings"
	"unicode"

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
	if err := r.ValidateInto(f,
		rule.Field(&f.Name, rule.Required.Message("Ingresa el nombre de la marca."), rule.Max(100).Message("Usa máximo 100 caracteres.")),
		requests.Logo(&f.Logo),
	); err != nil {
		return err
	}
	f.Name = strings.ToUpper(f.Name)
	if f.Description != nil {
		f.Description = formatDescription(*f.Description)
	}
	return nil
}

func formatDescription(value string) *string {
	text := strings.TrimRightFunc(value, func(r rune) bool {
		return unicode.IsSpace(r) || r == '.'
	})
	if text == "" {
		return nil
	}
	chars := []rune(text)
	for i, char := range chars {
		if unicode.IsLetter(char) {
			chars[i] = unicode.ToUpper(char)
			break
		}
	}
	result := string(chars) + "."
	return &result
}

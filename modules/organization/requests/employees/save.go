package employees

import (
	"strings"

	"go.laravel.com/validation/rule"
	"go.laravel.com/web"
	"golang.org/x/image/webp"
)

type Save struct {
	DocumentType   string      `json:"document_type" transform:"uppercase"`
	DocumentNumber string      `json:"document_number"`
	FirstNames     string      `json:"first_names"`
	LastNames      string      `json:"last_names"`
	Phone          *string     `json:"phone"`
	Email          *string     `json:"email"`
	Photo          *web.Upload `json:"photo"`
	RemovePhoto    bool        `json:"remove_photo"`
	Active         *bool       `json:"active"`
}

func (f *Save) Validate(r *web.Request) error {
	if err := r.ValidateInto(f,
		rule.Field(&f.DocumentType, rule.Required.Message("Selecciona un tipo de documento."), rule.In("CC").Message("Selecciona un tipo de documento válido.")),
		rule.Field(&f.DocumentNumber, rule.Required.Message("Ingresa el número de documento."), rule.Max(30).Message("Usa máximo 30 caracteres.")),
		rule.Field(&f.FirstNames, rule.Required.Message("Ingresa los nombres."), rule.Max(100).Message("Usa máximo 100 caracteres.")),
		rule.Field(&f.LastNames, rule.Required.Message("Ingresa los apellidos."), rule.Max(100).Message("Usa máximo 100 caracteres.")),
		rule.Field(&f.Phone, rule.Max(20).Message("Usa máximo 20 caracteres.")),
		rule.Field(&f.Email, rule.Max(255).Message("Usa máximo 255 caracteres."), rule.Email.Message("Ingresa un correo electrónico válido.")),
		rule.Field(&f.Active, rule.Required.Message("Selecciona el estado del empleado.")),
		rule.Field(&f.Photo, rule.Max(2048).Message("La foto no debe superar los 2 MB."), rule.Mimes("webp").Message("La foto optimizada debe ser WebP.")),
	); err != nil {
		return err
	}
	f.FirstNames = strings.ToUpper(strings.Join(strings.Fields(f.FirstNames), " "))
	f.LastNames = strings.ToUpper(strings.Join(strings.Fields(f.LastNames), " "))
	if f.Email != nil {
		*f.Email = strings.ToLower(*f.Email)
	}
	return nil
}

func (f Save) PhotoError() string {
	if f.Photo == nil {
		return ""
	}
	const invalid = "La foto debe ser un WebP cuadrado (1:1) de hasta 1024 × 1024 px."
	file, err := f.Photo.Open()
	if err != nil {
		return invalid
	}
	defer file.Close()
	size, err := webp.DecodeConfig(file)
	if err != nil || size.Width < 1 || size.Width != size.Height || size.Width > 1024 {
		return invalid
	}
	if _, err = file.Seek(0, 0); err != nil {
		return invalid
	}
	if _, err = webp.Decode(file); err != nil {
		return invalid
	}
	return ""
}

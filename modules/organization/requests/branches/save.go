package branches

import (
	"strings"

	"go.laravel.com/validation/rule"
	"go.laravel.com/web"
	"golang.org/x/image/webp"
)

type Save struct {
	ReturnToDetail bool        `json:"return_to_detail"`
	RemovePhoto    bool        `json:"remove_photo"`
	CompanyID      int64       `json:"company_id"`
	Name           string      `json:"name"`
	Department     string      `json:"department"`
	City           string      `json:"city"`
	Address        string      `json:"address"`
	Phone          *string     `json:"phone"`
	Active         *bool       `json:"active"`
	Photo          *web.Upload `json:"photo"`
}

func (f *Save) Validate(r *web.Request) error {
	if err := r.ValidateInto(f,
		rule.Field(&f.CompanyID, rule.Required.Message("Selecciona una empresa."), rule.Exists("empresas", "id").Message("Selecciona una empresa registrada.")),
		rule.Field(&f.Name, rule.Required.Message("Ingresa el nombre de la sede."), rule.Max(150).Message("Usa máximo 150 caracteres.")),
		rule.Field(&f.Department, rule.Required.Message("Selecciona un departamento.")),
		rule.Field(&f.City, rule.Required.Message("Selecciona una ciudad.")),
		rule.Field(&f.Address, rule.Required.Message("Ingresa la dirección."), rule.Max(255).Message("Usa máximo 255 caracteres.")),
		rule.Field(&f.Phone, rule.Max(30).Message("Usa máximo 30 caracteres.")),
		rule.Field(&f.Photo, rule.Max(2048).Message("La foto debe pesar como máximo 2 MB."), rule.Mimes("webp").Message("La foto optimizada debe estar en formato WebP.")),
	); err != nil {
		return err
	}
	f.Address = strings.ToUpper(f.Address)
	f.Name = strings.ToUpper(f.Name)
	return nil
}

func (f Save) PhotoError() string {
	const invalid = "La foto optimizada debe ser un WebP válido de hasta 1920 px en su lado más largo."
	if f.Photo == nil {
		return ""
	}
	file, err := f.Photo.Open()
	if err != nil {
		return invalid
	}
	defer file.Close()
	size, err := webp.DecodeConfig(file)
	if err != nil || size.Width <= 0 || size.Height <= 0 || max(size.Width, size.Height) > 1920 {
		return invalid
	}
	if size.Width*9 != size.Height*16 {
		return "La foto de la sede debe tener una proporción horizontal de 16:9, por ejemplo 1600 × 900 px."
	}
	if _, err = file.Seek(0, 0); err != nil {
		return invalid
	}
	if _, err = webp.Decode(file); err != nil {
		return invalid
	}
	return ""
}

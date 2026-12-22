package branches

import (
	"image"
	_ "image/jpeg"
	_ "image/png"
	"strings"

	"go.laravel.com/validation/rule"
	"go.laravel.com/web"
	_ "golang.org/x/image/webp"
)

type Save struct {
	RemovePhoto bool        `json:"remove_photo"`
	CompanyID   int64       `json:"company_id"`
	Name        string      `json:"name"`
	Department  string      `json:"department"`
	City        string      `json:"city"`
	Address     string      `json:"address"`
	Phone       *string     `json:"phone"`
	Active      *bool       `json:"active"`
	Photo       *web.Upload `json:"photo"`
}

func (f *Save) Validate(r *web.Request) error {
	if err := r.ValidateInto(f,
		rule.Field(&f.CompanyID, rule.Required.Message("Selecciona una empresa."), rule.Exists("empresas", "id").Message("Selecciona una empresa registrada.")),
		rule.Field(&f.Name, rule.Required.Message("Ingresa el nombre de la sede."), rule.Max(150).Message("Usa máximo 150 caracteres.")),
		rule.Field(&f.Department, rule.Required.Message("Selecciona un departamento.")),
		rule.Field(&f.City, rule.Required.Message("Selecciona una ciudad.")),
		rule.Field(&f.Address, rule.Required.Message("Ingresa la dirección."), rule.Max(255).Message("Usa máximo 255 caracteres.")),
		rule.Field(&f.Phone, rule.Max(30).Message("Usa máximo 30 caracteres.")),
		rule.Field(&f.Photo, rule.Max(2048).Message("La foto debe pesar como máximo 2 MB."), rule.Mimes("jpg", "png", "webp").Message("Selecciona una foto JPG, PNG o WebP.")),
	); err != nil {
		return err
	}
	f.Address = strings.ToUpper(f.Address)
	f.Name = strings.ToUpper(f.Name)
	return nil
}

func (f Save) ValidPhoto() bool {
	if f.Photo == nil {
		return true
	}
	file, err := f.Photo.Open()
	if err != nil {
		return false
	}
	defer file.Close()
	size, _, err := image.DecodeConfig(file)
	if err != nil || size.Width <= 0 || size.Height <= 0 {
		return false
	}
	// Bound memory before decoding an untrusted compressed image.
	if size.Width*size.Height > 40000000 {
		return false
	}
	if _, err = file.Seek(0, 0); err != nil {
		return false
	}
	_, _, err = image.Decode(file)
	return err == nil
}

package companies

import (
	"strings"

	"go.laravel.com/model"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/modules/organization/models"
	"app/modules/organization/requests"
)

const DuplicateNIT = "Ya existe una empresa con este NIT."

type Save struct {
	RemoveLogo bool        `json:"remove_logo"`
	LegalName  string      `json:"legal_name"`
	TradeName  *string     `json:"trade_name"`
	NIT        string      `json:"nit"`
	Logo       *web.Upload `json:"logo"`
	Active     *bool       `json:"active"`
}

func (f *Save) Validate(r *web.Request, current *models.Company) error {
	unique := model.Unique[models.Company]()
	if current != nil {
		unique = unique.Ignore(current)
	}
	if err := r.ValidateInto(f,
		rule.Field(&f.LegalName, rule.Required.Message("Ingresa la razón social."), rule.Max(200).Message("Usa máximo 200 caracteres.")),
		rule.Field(&f.TradeName, rule.Max(150).Message("Usa máximo 150 caracteres.")),
		rule.Field(&f.NIT, rule.Required.Message("Ingresa el NIT."), rule.Max(20).Message("Usa máximo 20 caracteres."), unique.Message(DuplicateNIT)),
		requests.Logo(&f.Logo),
	); err != nil {
		return err
	}
	f.LegalName = strings.ToUpper(f.LegalName)
	if f.TradeName != nil {
		*f.TradeName = strings.ToUpper(*f.TradeName)
	}
	return nil
}

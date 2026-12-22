package positions

import (
	"strings"

	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/modules/organization/requests"
)

type Save struct {
	CompanyID   *int64   `json:"company_id"`
	BranchID    *int64   `json:"branch_id"`
	JobTitleID  int64    `json:"job_title_id"`
	ParentID    *int64   `json:"parent_id"`
	Coverage    string   `json:"coverage"`
	Companies   []int64  `json:"companies"`
	Branches    []int64  `json:"branches"`
	Name        string   `json:"name"`
	Description *string  `json:"description"`
	Active      *bool    `json:"active"`
	Quantity    *int     `json:"quantity"`
	Confirmed   []string `json:"confirmed"`
}

func (f *Save) Validate(r *web.Request) error {
	if err := r.ValidateInto(f,
		rule.Field(&f.JobTitleID, rule.Required.Message("Selecciona un cargo.")),
		rule.Field(&f.Name, rule.Required.Message("Ingresa el nombre del puesto."), rule.Max(150).Message("Usa máximo 150 caracteres.")),
		rule.Field(&f.Active, rule.Required.Message("Selecciona el estado del puesto.")),
	); err != nil {
		return err
	}
	f.Name = strings.ToUpper(strings.Join(strings.Fields(f.Name), " "))
	if f.Description != nil {
		f.Description = requests.FormatDescription(*f.Description)
	}
	return nil
}

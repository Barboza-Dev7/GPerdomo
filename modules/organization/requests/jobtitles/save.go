package jobtitles

import (
	"context"
	"strings"

	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/modules/organization/models"
	"app/modules/organization/requests"
)

type Save struct {
	AreaID       int64   `json:"area_id"`
	DepartmentID *int64  `json:"department_id"`
	Name         string  `json:"name"`
	Description  *string `json:"description"`
	Active       *bool   `json:"active"`
}

func (f *Save) Validate(r *web.Request) error {
	if err := r.ValidateInto(f,
		rule.Field(&f.AreaID, rule.Required.Message("Selecciona un área."), rule.Exists("areas", "id").Message("Selecciona un área registrada.")),
		rule.Field(&f.DepartmentID, rule.Func(f.validateDepartment)),
		rule.Field(&f.Name, rule.Required.Message("Ingresa el nombre del cargo."), rule.Max(100).Message("Usa máximo 100 caracteres.")),
		rule.Field(&f.Active, rule.Required.Message("Selecciona el estado del cargo.")),
	); err != nil {
		return err
	}
	f.Name = strings.ToUpper(strings.Join(strings.Fields(f.Name), " "))
	if f.Description != nil {
		f.Description = requests.FormatDescription(*f.Description)
	}
	return nil
}

func (f *Save) validateDepartment(ctx context.Context, field validation.Field) error {
	if f.DepartmentID == nil {
		return nil
	}
	exists, err := model.Query[models.Department]().WhereEq("area_id", f.AreaID).WhereEq("id", *f.DepartmentID).Exists(ctx)
	if err != nil {
		return err
	}
	if !exists {
		return field.Fail("El departamento debe pertenecer al área seleccionada.")
	}
	return nil
}

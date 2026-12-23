package assignments

import (
	"slices"
	"strings"
	"time"

	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"
)

type Save struct {
	Company     int64  `json:"company"`
	Position    int64  `json:"position"`
	Replacement int64  `json:"replacement"`
	Start       string `json:"start"`
	End         string `json:"end"`
	Effective   string `json:"effective"`
	Temporary   bool   `json:"temporary"`
	Reason      string `json:"reason"`
	Origin      int64  `json:"origin"`
	Destination int64  `json:"destination"`
	Kind        string `json:"kind"`
	Source      int64  `json:"source"`
	Version     string `json:"version"`
}

func (f *Save) Validate(r *web.Request) error {
	if err := r.ValidateInto(f, rule.Field(&f.Reason, rule.Max(500).Message("Usa máximo 500 caracteres."))); err != nil {
		return err
	}
	f.Reason = strings.TrimSpace(f.Reason)
	return nil
}

func (f Save) Check(action string) validation.Errors {
	var issues validation.Errors
	date := func(field, value, layout string) {
		if day, err := time.Parse(layout, value); err != nil || day.Year() < 1 {
			issues.Add(field, "Indica una fecha válida.")
		}
	}
	if slices.Contains([]string{"retiros", "traslados", "reversiones", "anulaciones", "finalizaciones", "apoyos", "encargos", "ausencias"}, action) && f.Reason == "" {
		issues.Add("reason", "Escribe el motivo del cambio.")
	}
	if slices.Contains([]string{"editar", "principal", "traslados", "reversiones", "anulaciones", "finalizaciones"}, action) && strings.TrimSpace(f.Version) == "" {
		issues.Add("form", "Actualiza el historial antes de realizar el cambio.")
	}
	switch action {
	case "vinculaciones", "retiros":
		date("start", f.Start, time.DateOnly)
		if action == "vinculaciones" && f.Company <= 0 {
			issues.Add("company", "Selecciona una empresa.")
		}
	case "asignaciones", "traslados", "editar", "finalizaciones":
		if action == "asignaciones" || action == "traslados" {
			date("start", f.Start, time.DateOnly)
			if f.Position <= 0 {
				issues.Add("position", "Selecciona un puesto.")
			}
		}
		if f.End != "" || action == "finalizaciones" || (f.Temporary && action != "traslados") {
			date("end", f.End, time.DateOnly)
		}
	case "cancelaciones":
		if !slices.Contains([]string{"ausencias", "encargos", "apoyos"}, f.Kind) {
			issues.Add("form", "Selecciona un movimiento válido.")
		}
	case "principal":
		date("effective", f.Effective, time.DateOnly)
	case "ausencias", "apoyos", "encargos":
		date("start", f.Start, "2006-01-02T15:04")
		date("end", f.End, "2006-01-02T15:04")
		if action == "ausencias" {
			if !slices.Contains([]string{"Vacaciones", "Incapacidad", "Permiso", "Licencia", "Otra"}, f.Kind) {
				issues.Add("kind", "Selecciona el tipo de ausencia.")
			}
		} else {
			if f.Source <= 0 {
				issues.Add("form", "Selecciona una asignación de origen.")
			}
			if f.Destination <= 0 {
				issues.Add("destination", "Selecciona el destino.")
			}
			if action == "apoyos" && f.Origin <= 0 {
				issues.Add("origin", "Selecciona la sede de origen.")
			}
		}
	}
	return issues
}

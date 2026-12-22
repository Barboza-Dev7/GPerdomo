package assignments

import (
	"strings"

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

package positions

import (
	"context"
	"encoding/json/v2"
	"fmt"
	"slices"
	"strings"
	"unicode/utf8"

	"go.laravel.com/db"
	"go.laravel.com/model"

	"app/modules/organization/models"
	requests "app/modules/organization/requests/positions"
)

func Save(ctx context.Context, id, userID int64, f requests.Save) error {
	return db.Transaction(ctx, func(ctx context.Context) error {
		// Serialize hierarchy changes across companies, including the final numbering check.
		if _, err := db.Exec(ctx, "SELECT pg_advisory_xact_lock(74320117)"); err != nil {
			return err
		}
		c, err := Load(ctx)
		if err != nil {
			return err
		}
		var old *Record
		if id != 0 {
			for i := range c.Positions {
				if c.Positions[i].ID == id {
					old = &c.Positions[i]
					break
				}
			}
			if old == nil {
				return Invalid{"name", "El puesto ya no existe."}
			}
		}
		p := Record{
			Position: models.Position{
				ID: id, CompanyID: f.CompanyID, BranchID: f.BranchID,
				JobTitleID: f.JobTitleID, ParentID: f.ParentID, Coverage: f.Coverage,
				Name: f.Name, Description: f.Description, Active: *f.Active,
			},
			Companies: f.Companies, Branches: f.Branches,
		}
		if old != nil {
			usage, err := db.Select[struct {
				History  bool
				Reserved bool
			}](ctx, `SELECT EXISTS(SELECT 1 FROM asignaciones WHERE puesto_id=?) AS history,
EXISTS(SELECT 1 FROM asignaciones WHERE puesto_id=? AND activo AND (fecha_fin IS NULL OR fecha_fin>=(now() AT TIME ZONE 'America/Bogota')::date))
OR EXISTS(SELECT 1 FROM encargos_temporales WHERE puesto_destino_id=? AND activo AND fin>now()) AS reserved`, id, id, id)
			if err != nil {
				return err
			}
			if usage[0].History && (!same(p.CompanyID, old.CompanyID) || !same(p.BranchID, old.BranchID) || p.JobTitleID != old.JobTitleID) {
				return Invalid{"job_title_id", "El puesto tiene historial laboral. Conserva el cargo, la empresa y la sede base."}
			}
			if usage[0].Reserved && !p.Active {
				return Invalid{"active", "Hay asignaciones o encargos vigentes o programados."}
			}
		}
		if err := c.validate(p, old); err != nil {
			return err
		}
		names, err := c.names(p, f)
		if err != nil {
			return err
		}
		for _, name := range names {
			row := p
			row.Name = name
			if old != nil && unchanged(row, *old) {
				return nil
			}
			if err := persist(ctx, &row, old, userID); err != nil {
				return err
			}
		}
		return nil
	})
}

func (c Catalog) names(p Record, f requests.Save) ([]string, error) {
	if f.Quantity == nil {
		return []string{p.Name}, nil
	}
	n := *f.Quantity
	if p.ID != 0 || n < 1 || n > 100 {
		return nil, Invalid{"quantity", "Solo puedes crear entre 1 y 100 puestos."}
	}
	if n == 1 {
		return []string{p.Name}, nil
	}
	if utf8.RuneCountInString(p.Name) > 145 {
		return nil, Invalid{"name", "Usa máximo 145 caracteres para puestos numerados."}
	}
	used := map[string]bool{}
	for _, other := range c.Positions {
		if same(other.CompanyID, p.CompanyID) && same(other.BranchID, p.BranchID) {
			used[strings.ToUpper(other.Name)] = true
		}
	}
	names := make([]string, 0, n)
	for i := 1; len(names) < n; i++ {
		name := fmt.Sprintf("%s %02d", p.Name, i)
		if !used[name] {
			names = append(names, name)
		}
	}
	if !slices.Equal(names, f.Confirmed) {
		return nil, Invalid{"quantity", "La numeración cambió. Actualiza la página y revisa la vista previa."}
	}
	return names, nil
}

func persist(ctx context.Context, p, old *Record, userID int64) error {
	kind := "creado"
	if old == nil {
		if err := model.Create(ctx, &p.Position); err != nil {
			return err
		}
	} else {
		kind = "actualizado"
		previous := old.Position
		if err := model.Update(ctx, &previous, db.Values{
			"empresa_id": p.CompanyID, "sede_id": p.BranchID, "cargo_id": p.JobTitleID, "puesto_superior_id": p.ParentID,
			"nombre": p.Name, "descripcion": p.Description, "activo": p.Active, "cobertura": p.Coverage,
		}); err != nil {
			return err
		}
		if _, err := db.Exec(ctx, "DELETE FROM puesto_empresa WHERE puesto_id=?", p.ID); err != nil {
			return err
		}
	}
	if len(p.Companies) > 0 {
		if _, err := db.Exec(ctx, "INSERT INTO puesto_empresa (puesto_id,empresa_id) SELECT ?,id FROM empresas WHERE id IN (?)", p.ID, db.In(p.Companies)); err != nil {
			return err
		}
	}
	if len(p.Branches) > 0 {
		if _, err := db.Exec(ctx, "INSERT INTO puesto_sede (puesto_id,empresa_id,sede_id) SELECT ?,empresa_id,id FROM sedes WHERE id IN (?)", p.ID, db.In(p.Branches)); err != nil {
			return err
		}
	}
	payload, err := json.Marshal(map[string]any{"antes": old, "despues": p})
	if err != nil {
		return err
	}
	_, err = db.Exec(ctx, "INSERT INTO puesto_eventos (puesto_id,usuario_id,tipo,datos,created_at) VALUES (?,?,?,?::jsonb,CURRENT_TIMESTAMP)", p.ID, userID, kind, string(payload))
	return err
}

func unchanged(a, b Record) bool {
	slices.Sort(a.Companies)
	slices.Sort(b.Companies)
	slices.Sort(a.Branches)
	slices.Sort(b.Branches)
	return a.Name == b.Name && same(a.Description, b.Description) && a.Active == b.Active &&
		same(a.CompanyID, b.CompanyID) && same(a.BranchID, b.BranchID) && a.JobTitleID == b.JobTitleID &&
		same(a.ParentID, b.ParentID) && a.Coverage == b.Coverage && slices.Equal(a.Companies, b.Companies) && slices.Equal(a.Branches, b.Branches)
}

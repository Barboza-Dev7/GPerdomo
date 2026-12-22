package positions

import "slices"

type Invalid struct{ Field, Message string }

func (e Invalid) Error() string { return e.Message }

func same[T comparable](a, b *T) bool {
	return a == b || (a != nil && b != nil && *a == *b)
}

func (c Catalog) validate(p Record, old *Record) error {
	changed := old == nil || !same(old.CompanyID, p.CompanyID) || !same(old.BranchID, p.BranchID) || old.JobTitleID != p.JobTitleID
	check := changed || p.Active
	companies := map[int64]bool{}
	for _, co := range c.Companies {
		companies[co.ID] = co.Active
	}
	branches := map[int64]Branch{}
	for _, b := range c.Branches {
		branches[b.ID] = b
	}
	var title JobTitle
	for _, t := range c.JobTitles {
		if t.ID == p.JobTitleID {
			title = t
			break
		}
	}
	if title.ID == 0 || (check && !title.Active) {
		return Invalid{"job_title_id", "Selecciona un cargo activo con área y departamento habilitados."}
	}
	if p.CompanyID != nil {
		if active, ok := companies[*p.CompanyID]; !ok || (check && !active) {
			return Invalid{"company_id", "Selecciona una empresa base activa."}
		}
	}
	if p.BranchID != nil {
		b, ok := branches[*p.BranchID]
		if !ok || p.CompanyID == nil || b.CompanyID != *p.CompanyID || (check && !b.Active) {
			return Invalid{"branch_id", "Selecciona una sede activa de la empresa base."}
		}
		if check && !slices.Contains(c.BranchAreas, BranchArea{b.ID, title.AreaID}) {
			return Invalid{"job_title_id", "El área del cargo no está habilitada en la sede base."}
		}
	}
	if err := validateCoverage(p, companies, branches); err != nil {
		return err
	}
	return c.validateHierarchy(p, old, changed, branches)
}

func validateCoverage(p Record, companies map[int64]bool, branches map[int64]Branch) error {
	switch p.Coverage {
	case "grupo":
		if len(p.Companies)+len(p.Branches) > 0 {
			return Invalid{"coverage", "Todo el grupo no requiere empresas ni sedes adicionales."}
		}
		return nil
	case "empresa":
		if p.CompanyID == nil || len(p.Companies) != 1 || p.Companies[0] != *p.CompanyID {
			return Invalid{"company_id", "Selecciona la empresa que cubre el puesto."}
		}
	case "empresas":
		if len(p.Companies) < 2 {
			return Invalid{"coverage", "Selecciona al menos dos empresas."}
		}
	default:
		return Invalid{"coverage", "Selecciona una cobertura válida."}
	}
	selected := map[int64]bool{}
	for _, id := range p.Companies {
		if active, ok := companies[id]; !ok || selected[id] || (p.Active && !active) {
			return Invalid{"coverage", "Revisa las empresas seleccionadas y su estado."}
		}
		selected[id] = true
	}
	if p.CompanyID != nil && !selected[*p.CompanyID] {
		return Invalid{"company_id", "Incluye la empresa base en la cobertura."}
	}
	seen := map[int64]bool{}
	for _, id := range p.Branches {
		b, ok := branches[id]
		if !ok || seen[id] || !selected[b.CompanyID] || (p.Active && !b.Active) {
			return Invalid{"coverage", "Revisa las sedes seleccionadas y sus empresas."}
		}
		seen[id] = true
		if p.BranchID != nil && b.CompanyID == *p.CompanyID && !slices.Contains(p.Branches, *p.BranchID) {
			return Invalid{"coverage", "Incluye la sede base en la cobertura de su empresa."}
		}
	}
	return nil
}

// An empty branch selection for a covered company includes its future branches.
func contains(parent, child Record, branches map[int64]Branch) bool {
	if parent.Coverage == "grupo" {
		return true
	}
	if child.Coverage == "grupo" {
		return false
	}
	for _, id := range child.Companies {
		if !slices.Contains(parent.Companies, id) {
			return false
		}
		inCompany := func(branch int64) bool { return branches[branch].CompanyID == id }
		if !slices.ContainsFunc(parent.Branches, inCompany) {
			continue
		}
		if !slices.ContainsFunc(child.Branches, inCompany) {
			return false
		}
		for _, b := range child.Branches {
			if inCompany(b) && !slices.Contains(parent.Branches, b) {
				return false
			}
		}
	}
	return true
}

func (c Catalog) validateHierarchy(p Record, old *Record, changed bool, branches map[int64]Branch) error {
	byID := make(map[int64]Record, len(c.Positions))
	for _, other := range c.Positions {
		byID[other.ID] = other
		if other.ParentID == nil || *other.ParentID != p.ID {
			continue
		}
		if changed {
			return Invalid{"company_id", "Reasigna los subordinados antes de cambiar la empresa, sede o cargo."}
		}
		if !p.Active && other.Active {
			return Invalid{"active", "Reasigna los subordinados activos antes de desactivar este puesto."}
		}
		if !contains(p, other, branches) {
			return Invalid{"coverage", "La cobertura debe incluir a todos los subordinados."}
		}
	}
	visited := map[int64]bool{p.ID: true}
	for id := p.ParentID; id != nil; {
		parent, ok := byID[*id]
		if !ok || visited[*id] {
			return Invalid{"parent_id", "Elige un superior válido que no genere un ciclo."}
		}
		if *id == *p.ParentID {
			if !parent.Active && (old == nil || !same(old.ParentID, id) || p.Active) {
				return Invalid{"parent_id", "Selecciona un puesto superior activo."}
			}
			if !contains(parent, p, branches) {
				return Invalid{"parent_id", "El superior debe cubrir todas las empresas y sedes del puesto."}
			}
		}
		visited[*id] = true
		id = parent.ParentID
	}
	return nil
}

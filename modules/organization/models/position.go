package models

import (
	"time"

	"go.laravel.com/model"
)

type Position struct {
	model.Model
	ID          int64      `json:"id"`
	CompanyID   *int64     `json:"company_id" db:"empresa_id"`
	BranchID    *int64     `json:"branch_id" db:"sede_id"`
	JobTitleID  int64      `json:"job_title_id" db:"cargo_id"`
	ParentID    *int64     `json:"parent_id" db:"puesto_superior_id"`
	Coverage    string     `json:"coverage" db:"cobertura"`
	Name        string     `json:"name" db:"nombre"`
	Description *string    `json:"description" db:"descripcion"`
	Active      bool       `json:"active" db:"activo"`
	CreatedAt   *time.Time `json:"-"`
	UpdatedAt   *time.Time `json:"-"`
}

func (Position) TableName() string { return "puestos" }

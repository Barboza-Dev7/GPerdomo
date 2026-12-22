package models

import (
	"time"

	"go.laravel.com/model"
)

type JobTitle struct {
	model.Model
	DepartmentID *int64     `json:"department_id" db:"departamento_id"`
	AreaID       int64      `json:"area_id" db:"area_id"`
	ID           int64      `json:"id"`
	Name         string     `json:"name" db:"nombre"`
	Description  *string    `json:"description" db:"descripcion"`
	Active       *bool      `json:"active" db:"activo,default"`
	CreatedAt    *time.Time `json:"-"`
	UpdatedAt    *time.Time `json:"-"`
}

func (JobTitle) TableName() string { return "cargos" }

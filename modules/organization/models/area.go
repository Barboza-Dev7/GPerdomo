package models

import (
	"time"

	"go.laravel.com/model"
)

type Area struct {
	model.Model
	Departments []Department `json:"departments,omitzero" model:"has_many"`
	ID          int64        `json:"id"`
	Name        string       `json:"name" db:"nombre"`
	Description *string      `json:"description" db:"descripcion"`
	Active      *bool        `json:"active" db:"activo,default"`
	CreatedAt   *time.Time   `json:"-"`
	UpdatedAt   *time.Time   `json:"-"`
}

func (Area) TableName() string { return "areas" }

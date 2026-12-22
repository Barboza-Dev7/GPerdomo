package models

import (
	"time"

	"go.laravel.com/model"
)

type Employee struct {
	model.Model
	ID             int64      `json:"id"`
	DocumentType   string     `json:"-" db:"tipo_documento"`
	DocumentNumber string     `json:"-" db:"numero_documento"`
	FirstNames     string     `json:"first_names" db:"nombres"`
	LastNames      string     `json:"last_names" db:"apellidos"`
	Phone          *string    `json:"-" db:"telefono"`
	Email          *string    `json:"-" db:"correo"`
	Photo          *string    `json:"-" db:"foto"`
	Active         *bool      `json:"active" db:"activo,default"`
	UserID         *int64     `json:"-"`
	CreatedAt      *time.Time `json:"-"`
	UpdatedAt      *time.Time `json:"-"`
}

func (Employee) TableName() string { return "empleados" }

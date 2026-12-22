package models

import (
	"go.laravel.com/model"
	"time"
)

type Branch struct {
	model.Model
	ID         int64      `json:"id"`
	CompanyID  int64      `json:"company_id" db:"empresa_id"`
	Name       string     `json:"name" db:"nombre"`
	Department string     `json:"department" db:"departamento"`
	City       string     `json:"city" db:"ciudad"`
	Address    string     `json:"address" db:"direccion"`
	Phone      *string    `json:"phone" db:"telefono"`
	Active     *bool      `json:"active" db:"activa,default"`
	Photo      *string    `json:"-" db:"foto"`
	CreatedAt  *time.Time `json:"-"`
	UpdatedAt  *time.Time `json:"-"`
}

func (Branch) TableName() string { return "sedes" }

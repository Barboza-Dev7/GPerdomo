package models

import (
	"time"

	"go.laravel.com/model"
)

type Company struct {
	model.Model

	ID        int64      `json:"id"`
	LegalName string     `json:"legal_name" db:"razon_social"`
	TradeName *string    `json:"trade_name" db:"nombre_comercial"`
	NIT       string     `json:"nit"`
	Logo      *string    `json:"-"`
	Active    *bool      `json:"active" db:"activa,default"`
	CreatedAt *time.Time `json:"created_at"`
	UpdatedAt *time.Time `json:"updated_at"`
}

func (Company) TableName() string { return "empresas" }

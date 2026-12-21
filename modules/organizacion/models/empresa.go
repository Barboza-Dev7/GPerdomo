package models

import (
	"time"

	"go.laravel.com/model"
)

type Empresa struct {
	model.Model

	ID              int64      `json:"id"`
	RazonSocial     string     `json:"razon_social"`
	NombreComercial *string    `json:"nombre_comercial"`
	NIT             string     `json:"nit"`
	Logo            *string    `json:"logo"`
	Activa          *bool      `json:"activa" db:",default"`
	CreatedAt       *time.Time `json:"created_at"`
	UpdatedAt       *time.Time `json:"updated_at"`
}

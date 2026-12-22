package models

import (
	"time"

	"go.laravel.com/model"
)

type Brand struct {
	model.Model
	Branches    []Branch   `json:"-" model:"belongs_to_many,table=sede_marca,parent_column=marca_id,related_column=sede_id"`
	ID          int64      `json:"id"`
	Name        string     `json:"name" db:"nombre"`
	Description *string    `json:"description" db:"descripcion"`
	Logo        *string    `json:"-"`
	Active      *bool      `json:"active" db:"activa,default"`
	CreatedAt   *time.Time `json:"created_at"`
	UpdatedAt   *time.Time `json:"updated_at"`
}

func (Brand) TableName() string { return "marcas" }

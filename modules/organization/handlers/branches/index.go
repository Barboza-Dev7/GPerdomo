package branches

import (
	"strconv"

	"go.laravel.com/db"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/modules/organization/models"
)

type companyOption struct {
	ID   int64  `json:"id"`
	Name string `json:"name"`
}

type branchRow struct {
	models.Branch
	PhotoURL string `json:"photo_url,omitempty"`
}

func companyOptions(r *web.Request) ([]companyOption, error) {
	return db.Table("empresas").
		Select("id").
		SelectRaw("coalesce(nombre_comercial, razon_social) as name").
		OrderBy("razon_social").
		Get[companyOption](r)
}

func rowFor(branch models.Branch) branchRow {
	row := branchRow{Branch: branch}
	if branch.Photo != nil {
		row.PhotoURL = "/organizacion/sedes/" + strconv.FormatInt(branch.ID, 10) + "/foto"
	}
	return row
}

func Index(r *web.Request) *web.Response {
	companies, err := companyOptions(r)
	if err != nil {
		return web.Fail(err)
	}
	branches, err := model.Query[models.Branch]().OrderBy("nombre").Get(r)
	if err != nil {
		return web.Fail(err)
	}
	rows := make([]branchRow, len(branches))
	for i, branch := range branches {
		rows[i] = rowFor(branch)
	}
	return inertia.Render("organization/branches/Index", inertia.Props{
		"companies": companies,
		"branches":  rows,
	})
}

package companies

import (
	"strconv"

	"go.laravel.com/db"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/modules/organization/models"
)

func Index(r *web.Request) *web.Response {
	companies, err := model.Query[models.Company]().OrderBy("razon_social").Get(r)
	if err != nil {
		return web.Fail(err)
	}
	counts, err := db.Table("sedes").Select("empresa_id").SelectRaw("count(*) as total").GroupBy("empresa_id").Get[struct {
		CompanyID int64 `db:"empresa_id"`
		Total     int64
	}](r)
	if err != nil {
		return web.Fail(err)
	}
	totals := make(map[int64]int64, len(counts))
	for _, count := range counts {
		totals[count.CompanyID] = count.Total
	}
	rows := make([]inertia.Props, 0, len(companies))
	for _, company := range companies {
		row := inertia.Props{
			"id":           company.ID,
			"legal_name":   company.LegalName,
			"trade_name":   company.TradeName,
			"branch_count": totals[company.ID],
			"nit":          company.NIT,
			"active":       company.Active,
		}
		if company.Logo != nil {
			url := "/organizacion/empresas/" + strconv.FormatInt(company.ID, 10) + "/logo"
			if company.UpdatedAt != nil {
				url += "?v=" + strconv.FormatInt(company.UpdatedAt.UnixMicro(), 10)
			}
			row["logo_url"] = url
		}
		rows = append(rows, row)
	}
	return inertia.Render("organization/companies/Index", inertia.Props{"companies": rows})
}

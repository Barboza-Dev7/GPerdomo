package branches

import (
	"strconv"

	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/modules/organization/models"
	"app/modules/organization/services/assignments"
)

func Show(r *web.Request) *web.Response {
	branch, err := model.FromRoute[models.Branch](r)
	if err != nil {
		return web.Fail(err)
	}
	return RenderDetail(r, branch, nil)
}

type SettingOption struct {
	ID       int64  `json:"id"`
	Name     string `json:"name"`
	Active   bool   `json:"active"`
	Selected bool   `json:"selected"`
}

type Settings struct {
	Areas  []SettingOption `json:"areas"`
	Brands []SettingOption `json:"brands"`
}

func RenderDetail(r *web.Request, branch models.Branch, settings *Settings) *web.Response {
	company, err := model.Find[models.Company](r, branch.CompanyID)
	if err != nil {
		return web.Fail(err)
	}
	companies, err := companyOptions(r)
	if err != nil {
		return web.Fail(err)
	}

	details := inertia.Props{
		"legal_name": company.LegalName,
		"trade_name": company.TradeName,
		"nit":        company.NIT,
	}
	if company.Logo != nil {
		url := "/organizacion/empresas/" + strconv.FormatInt(company.ID, 10) + "/logo"
		if company.UpdatedAt != nil {
			url += "?v=" + strconv.FormatInt(company.UpdatedAt.UnixMicro(), 10)
		}
		details["logo_url"] = url
	}
	var params struct {
		Personal bool `json:"personal"`
	}
	if err := r.QueryInto(&params); err != nil {
		return web.Fail(err)
	}
	staff, err := assignments.BranchStaff(r, branch.ID)
	if err != nil {
		return web.Fail(err)
	}
	row := rowFor(branch)
	if row.PhotoURL != "" && branch.UpdatedAt != nil {
		row.PhotoURL += "?v=" + strconv.FormatInt(branch.UpdatedAt.UnixMicro(), 10)
	}
	return inertia.Render("organization/branches/Show", inertia.Props{
		"personal": params.Personal && settings == nil, "staff": staff,
		"branch":    row,
		"settings":  settings,
		"createdAt": branch.CreatedAt,
		"company":   details,
		"companies": companies,
	})
}

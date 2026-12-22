package branchsettings

import "go.laravel.com/web"

type Save struct {
	Areas  []int64 `json:"areas"`
	Brands []int64 `json:"brands"`
}

func (f *Save) Validate(r *web.Request) error {
	return r.BindInto(f)
}

func ValidIDs(ids []int64) bool {
	if ids == nil {
		return false
	}
	seen := make(map[int64]bool, len(ids))
	for _, id := range ids {
		if id <= 0 || seen[id] {
			return false
		}
		seen[id] = true
	}
	return true
}

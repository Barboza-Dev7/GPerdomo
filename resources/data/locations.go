package data

import (
	_ "embed"
	"encoding/json"
	"slices"
)

//go:embed colombia.json
var catalog []byte

var departments map[string][]string

func init() {
	if err := json.Unmarshal(catalog, &departments); err != nil {
		panic(err)
	}
}

func HasCity(department, city string) bool {
	return slices.Contains(departments[department], city)
}

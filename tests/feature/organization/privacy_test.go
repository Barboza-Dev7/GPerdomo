package organization_test

import (
	"encoding/json"
	"strings"
	"testing"

	"app/modules/organization/models"
)

func TestPrivateLogoPathsAreNotSerialized(t *testing.T) {
	path := "private/example.png"
	for _, record := range []any{models.Company{Logo: &path}, models.Brand{Logo: &path}} {
		payload, err := json.Marshal(record)
		if err != nil {
			t.Fatal(err)
		}
		if strings.Contains(string(payload), path) {
			t.Errorf("%T exposed its storage path", record)
		}
	}
}

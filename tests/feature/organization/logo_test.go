package organization_test

import (
	"bytes"
	"encoding/json/jsontext"
	"io"
	"testing"

	"go.laravel.com/validation"
	"go.laravel.com/web"
	"go.laravel.com/webtest"

	"app/modules/organization/requests"
)

type logoFile []byte

func (f logoFile) Name() string        { return "logo.png" }
func (f logoFile) Size() int64         { return int64(len(f)) }
func (f logoFile) ContentType() string { return "image/png" }
func (f logoFile) Extension() string   { return "png" }
func (f logoFile) Open() (io.ReadCloser, error) {
	return io.NopCloser(bytes.NewReader(f)), nil
}

func TestSquareLogo(t *testing.T) {
	for _, test := range []struct {
		name    string
		content []byte
		valid   bool
	}{
		{"square", webtest.FakeImage("logo", "logo.png", 500, 500).Content, true},
		{"wide", webtest.FakeImage("logo", "logo.png", 501, 500).Content, false},
		{"tall", webtest.FakeImage("logo", "logo.png", 500, 501).Content, false},
		{"invalid header", []byte("invalid"), false},
	} {
		t.Run(test.name, func(t *testing.T) {
			var form struct {
				Logo *web.Upload `json:"logo"`
			}
			invalid, err := (validation.Validator{}).Validate(t.Context(), validation.Input{
				Target: &form,
				Fields: []validation.FieldRules{requests.Logo(&form.Logo)},
				Files:  map[jsontext.Pointer][]validation.File{"/logo": {logoFile(test.content)}},
			})
			if err != nil {
				t.Fatal(err)
			}
			if (len(invalid.Messages("logo")) == 0) != test.valid {
				t.Fatalf("expected valid=%t, got %v", test.valid, invalid)
			}
		})
	}
}

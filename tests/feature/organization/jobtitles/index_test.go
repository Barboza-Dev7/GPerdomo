package jobtitles_test

import (
	"testing"

	"app/database/factories"
	"app/tests"
)

func TestJobTitlesIndex(t *testing.T) {
	client := tests.New(t)
	client.Get("/organizacion/cargos").AssertRedirect("/login")

	user := client.Create(factories.User)
	client.ActingAs(&user).GetRoute("organization.jobtitles.index").
		AssertOK().AssertInertia("organization/jobtitles/Index")
}

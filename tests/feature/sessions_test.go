package feature_test

import (
	"net/url"
	"testing"

	"app/database/factories"
	"app/tests"
)

func TestGuestsMustLogIn(t *testing.T) {
	client := tests.New(t)
	client.Get("/dashboard").AssertRedirect("/login")
	client.Get("/login").AssertOK().AssertInertia("Welcome").AssertProp("showLogin", true)
	client.Get("/profile").AssertRedirect("/login")
	client.Post("/logout", url.Values{}).AssertRedirect("/login")
}

func TestLoginAndLogout(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	client.Post("/login", url.Values{"email": {user.Email}, "password": {"password"}}).
		AssertRedirect("/dashboard").AssertAuthenticatedAs(&user)
	client.Get("/dashboard").AssertOK().AssertInertia("Dashboard").AssertProp("userName", user.Name)
	client.Get("/profile").AssertOK().AssertInertia("Profile").
		AssertProp("userName", user.Name).AssertProp("email", user.Email)
	client.Get("/login").AssertRedirect("/dashboard")
	client.Get("/").AssertRedirect("/dashboard")

	client.Post("/logout", url.Values{}).AssertRedirect("/").AssertGuest()
	client.Get("/dashboard").AssertRedirect("/login")
}

func TestLoginRejectsInvalidInput(t *testing.T) {
	client := tests.New(t)
	client.Post("/login", url.Values{"email": {"invalid"}}).
		AssertInvalid("email", "password").AssertGuest()
}

func TestFailedLoginsAreLimited(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)
	for range 5 {
		client.Post("/login", url.Values{"email": {user.Email}, "password": {"wrong"}}).
			AssertInvalid("email").AssertGuest()
	}

	client.Post("/login", url.Values{"email": {user.Email}, "password": {"password"}}).
		AssertInvalidMessage("email", "Too many login attempts").AssertGuest()
}

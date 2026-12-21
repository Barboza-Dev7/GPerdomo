package seeders

import (
	"context"
	"errors"
	"os"
	"strings"

	"go.laravel.com/db"
	"go.laravel.com/hash"
	"go.laravel.com/model"

	"app/models"
)

func admin(ctx context.Context) error {
	email := strings.TrimSpace(os.Getenv("ADMIN_EMAIL"))
	password := os.Getenv("ADMIN_PASSWORD")
	if email == "" || strings.TrimSpace(password) == "" {
		return errors.New("admin seeder requires ADMIN_EMAIL and ADMIN_PASSWORD")
	}

	hashed, err := hash.Make(ctx, password)
	if err != nil {
		return err
	}

	_, _, err = model.FirstOrCreate[models.User](ctx,
		db.Values{"email": email},
		db.Values{"name": "Admin", "password": hashed},
	)
	return err
}

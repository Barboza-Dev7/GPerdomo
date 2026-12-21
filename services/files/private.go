package files

import (
	"context"
	"errors"
	"log/slog"

	"go.laravel.com/storage"
	"go.laravel.com/web"
)

// Save the replacement before persisting its path. Keep the original until the write succeeds.
func SavePrivate(ctx context.Context, directory string, previous *string, upload *web.Upload, remove bool, persist func(*string) error) error {
	if upload == nil && !remove {
		return persist(previous)
	}
	disk := storage.Use("local")
	var next *string
	if upload != nil {
		path, err := upload.Store(ctx, disk, directory)
		if err != nil {
			return err
		}
		next = &path
	}
	if err := persist(next); err != nil {
		if next != nil {
			return errors.Join(err, disk.Delete(context.WithoutCancel(ctx), *next))
		}
		return err
	}
	if previous != nil && (next == nil || *previous != *next) {
		if err := disk.Delete(context.WithoutCancel(ctx), *previous); err != nil {
			slog.ErrorContext(ctx, "Could not delete replaced private file", "error", err)
		}
	}
	return nil
}

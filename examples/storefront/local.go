package main

import (
	"bytes"
	"context"
	"fmt"
	"io"
	"log"
	"os"

	"github.com/resplix/storefront/go/storage"
)

func main() {
	if err := run(); err != nil {
		log.Fatal(err)
	}
}

func run() error {
	ctx := context.Background()
	dir, err := os.MkdirTemp("", "storefront-")
	if err != nil {
		return err
	}
	defer os.RemoveAll(dir)
	cfg := storage.NewConfig(storage.ProviderLocal, "demo").
		WithCredentials(map[string]any{"base_path": dir})
	client, err := storage.NewClient(ctx, cfg)
	if err != nil {
		return err
	}
	path, err := client.PathFor("demo-user", storage.CategoryUploads, "hello.txt")
	if err != nil {
		return err
	}
	want := []byte("hello")
	if _, err := client.Upload(ctx, path, bytes.NewReader(want)); err != nil {
		return err
	}
	body, err := client.Download(ctx, path)
	if err != nil {
		return err
	}
	defer body.Close()
	got, err := io.ReadAll(body)
	if err != nil {
		return err
	}
	if !bytes.Equal(got, want) {
		return fmt.Errorf("unexpected downloaded bytes: %q", got)
	}
	meta, err := client.Stat(ctx, path)
	if err != nil {
		return err
	}
	fmt.Printf("%s: %+v\n", path, meta)
	return client.Delete(ctx, path)
}

package main

import (
	"bytes"
	"context"
	"crypto/sha256"
	"errors"
	"fmt"
	"io"
	"log"
	"math"
	"os"
	"path/filepath"
	"time"

	"github.com/resplix/storefront/go/storage"
	"github.com/resplix/storefront/go/storage/provider"
)

type backend interface {
	provider.Provider
	provider.MultipartSink
}

func main() {
	if err := run(); err != nil {
		log.Fatal(err)
	}
}

func run() error {
	ctx, cancel := context.WithTimeout(context.Background(), time.Minute)
	defer cancel()

	dir, err := os.MkdirTemp("", "storefront-transfer-")
	if err != nil {
		return err
	}
	defer os.RemoveAll(dir)
	settings := storage.NewConfig(storage.ProviderLocal, "hot").
		WithCredentials(map[string]any{"base_path": dir})
	var origin backend = provider.NewLocalProvider(dir, "hot")
	var archive provider.Provider = provider.NewLocalProvider(dir, "archive")
	var unavailable provider.Provider = provider.NewLocalProvider(dir, "unavailable")
	if endpoint := os.Getenv("STOREFRONT_S3_ENDPOINT"); endpoint != "" {
		// The disposable test backend must already have buckets "hot" and "archive".
		config := provider.S3Config{
			Bucket: "hot", Region: "us-east-1", Endpoint: endpoint, UsePathStyle: true,
			AccessKey: os.Getenv("AWS_ACCESS_KEY_ID"), SecretKey: os.Getenv("AWS_SECRET_ACCESS_KEY"),
		}
		origin, err = provider.NewS3Provider(config)
		if err != nil {
			return err
		}
		config.Bucket = "archive"
		archive, err = provider.NewS3Provider(config)
		if err != nil {
			return err
		}
		config.Bucket = "unavailable"
		unavailable, err = provider.NewS3Provider(config)
		if err != nil {
			return err
		}
		settings = storage.NewConfig(storage.ProviderS3, "hot").WithEndpoint(endpoint).
			WithRegion(config.Region).WithCredentials(map[string]any{
			"access_key": config.AccessKey, "secret_key": config.SecretKey,
		})
	} else if err := os.WriteFile(filepath.Join(dir, "unavailable"), nil, 0o600); err != nil {
		return err
	}

	const path = "examples/upload"
	if err := upload(ctx, origin, path); err != nil {
		return err
	}
	ranges, err := origin.DownloadRanges(ctx, path, []provider.RangeSpec{
		{Start: 5 << 20, End: (5 << 20) + 3},
		{Start: 0, End: 3},
	})
	if err != nil {
		return err
	}
	if len(ranges) != 2 || !bytes.Equal(ranges[0].Data, []byte("tail")) ||
		!bytes.Equal(ranges[1].Data, []byte("aaaa")) {
		return fmt.Errorf("unexpected ranged results: %+v", ranges)
	}
	if _, err := origin.DownloadRange(ctx, path, 10, 9); err == nil {
		return errors.New("invalid range was accepted")
	}

	cancelled, err := origin.Begin(ctx, "examples/aborted")
	if err != nil {
		return err
	}
	if err := origin.Abort(ctx, cancelled); err != nil {
		return err
	}
	if exists, err := origin.Exists(ctx, "examples/aborted"); err != nil || exists {
		return fmt.Errorf("aborted upload produced an object: exists=%v error=%v", exists, err)
	}

	request := storage.CopyRequest{FromPath: path, ToPath: path, DestinationBucket: "unavailable"}
	if err := move(ctx, origin, unavailable, request); err == nil {
		return errors.New("copy to the unavailable destination succeeded")
	}
	if exists, err := origin.Exists(ctx, path); err != nil || !exists {
		return fmt.Errorf("failed copy did not preserve the source: exists=%v error=%v", exists, err)
	}
	request.DestinationBucket = "archive"
	if err := move(ctx, origin, archive, request); err != nil {
		return err
	}

	client, err := storage.NewClient(ctx, settings)
	if err != nil {
		return err
	}
	lifecycle := storage.NewLifecycleService(client, storage.TierRouting{ArchiveBucket: "archive"})
	// This is a managed bucket copy-back. For a provider reporting native
	// restore, LifecycleService instead requests native rehydration.
	if err := origin.Copy(ctx, provider.CopyRequest{
		FromPath: path, ToPath: path, SourceBucket: lifecycle.Routing().ArchiveBucket,
	}); err != nil {
		return err
	}
	if _, err := lifecycle.InspectObject(ctx, path); err != nil {
		return err
	}
	fmt.Println("multipart, ordered ranges, abort, verified move, and copy-back passed")
	return nil
}

func upload(ctx context.Context, sink provider.MultipartSink, path string) (err error) {
	id, err := sink.Begin(ctx, path)
	if err != nil {
		return err
	}
	defer func() {
		if err != nil {
			cleanup, cancel := context.WithTimeout(context.WithoutCancel(ctx), 5*time.Second)
			defer cancel()
			err = errors.Join(err, sink.Abort(cleanup, id))
		}
	}()
	first, err := sink.UploadPart(ctx, id, 1, bytes.Repeat([]byte("a"), 5<<20))
	if err != nil {
		return err
	}
	last, err := sink.UploadPart(ctx, id, 2, []byte("tail"))
	if err != nil {
		return err
	}
	return sink.Commit(ctx, id, []provider.MultipartPart{*first, *last})
}

func move(ctx context.Context, from, to provider.Provider, request provider.CopyRequest) error {
	source, err := from.Stat(ctx, request.FromPath)
	if err != nil {
		return err
	}
	total := source.SizeBytes
	if total > math.MaxInt64 {
		return errors.New("object is too large for the signed range offsets")
	}
	want, err := checksum(ctx, from, request.FromPath, int64(total))
	if err != nil {
		return err
	}
	if err := from.Copy(ctx, request); err != nil {
		return err
	}
	destination, err := to.Stat(ctx, request.ToPath)
	if err != nil {
		return err
	}
	if destination.SizeBytes != total {
		return fmt.Errorf("destination size %d differs from source size %d", destination.SizeBytes, total)
	}
	got, err := checksum(ctx, to, request.ToPath, int64(total))
	if err != nil {
		return err
	}
	if !bytes.Equal(got, want) {
		return errors.New("destination checksum differs from source checksum")
	}
	return from.Delete(ctx, request.FromPath)
}

func checksum(ctx context.Context, store provider.Provider, path string, size int64) ([]byte, error) {
	hash := sha256.New()
	if size == 0 {
		return hash.Sum(nil), nil
	}
	body, err := store.DownloadRange(ctx, path, 0, size-1)
	if err != nil {
		return nil, err
	}
	written, readErr := io.Copy(hash, body)
	closeErr := body.Close()
	if err := errors.Join(readErr, closeErr); err != nil {
		return nil, err
	}
	if written != size {
		return nil, fmt.Errorf("read %d bytes of %s, expected %d", written, path, size)
	}
	return hash.Sum(nil), nil
}

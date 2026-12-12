package main

import (
	"context"
	"fmt"
	"log"
	"net"
	"os"
	"time"

	radixip "github.com/Mwangi-Derrick/radixip/lib/go/adapters/grpc-interceptor"
	"github.com/Mwangi-Derrick/radixip/lib/go/config"
)

func main() {
	address := os.Getenv("DOCS_TEST_REDIS")
	if address == "" {
		address = "redis://127.0.0.1:6379/0"
	}
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	namespace := fmt.Sprintf("resplix-docs:%d", time.Now().UnixNano())
	limiter, err := radixip.NewRedisLimiter(address, namespace)
	if err != nil {
		log.Fatal(err)
	}
	defer limiter.Close()
	rule := config.RateLimitConfig{
		Algorithm: "fixed_window_counter", Capacity: 2, WindowSeconds: 3600,
		TTLSeconds: 60, BucketMode: config.BucketKeyMode{Mode: "ip"},
	}
	for _, want := range []bool{true, true, false} {
		got, err := limiter.Allow(ctx, "example", rule, net.ParseIP("192.0.2.10"))
		if err != nil || got != want {
			log.Fatalf("got %v, want %v: %v", got, want, err)
		}
	}
	fmt.Println("Redis-backed decisions passed")
}

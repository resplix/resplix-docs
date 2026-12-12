package main

import (
	"log"
	"net"

	radixip "github.com/Mwangi-Derrick/radixip/lib/go/adapters/grpc-interceptor"
	"google.golang.org/grpc"
	"google.golang.org/grpc/health"
	healthpb "google.golang.org/grpc/health/grpc_health_v1"
)

func main() {
	unary, stream, stop, err := radixip.NewFromYAML("policy.yaml", nil)
	if err != nil {
		log.Fatal(err)
	}
	defer stop()
	listener, err := net.Listen("tcp", "127.0.0.1:50052")
	if err != nil {
		log.Fatal(err)
	}
	server := grpc.NewServer(grpc.UnaryInterceptor(unary), grpc.StreamInterceptor(stream))
	healthServer := health.NewServer()
	healthServer.SetServingStatus("", healthpb.HealthCheckResponse_SERVING)
	healthpb.RegisterHealthServer(server, healthServer)
	log.Print(server.Serve(listener))
}

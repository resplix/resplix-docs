package main

import (
	"context"
	"fmt"
	"log"
	"os"
	"time"

	pb "github.com/Mwangi-Derrick/radixip/proto/radixip/v1"
	"google.golang.org/grpc"
	"google.golang.org/grpc/credentials/insecure"
)

func main() {
	target := os.Getenv("RADIXIP_ADDRESS")
	if target == "" {
		target = "127.0.0.1:50051"
	}
	conn, err := grpc.NewClient(target, grpc.WithTransportCredentials(insecure.NewCredentials()))
	if err != nil {
		log.Fatal(err)
	}
	defer conn.Close()
	ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
	defer cancel()
	result, err := pb.NewRadixServiceClient(conn).Lookup(ctx, &pb.LookupRequest{Ip: "192.0.2.10"})
	if err != nil {
		log.Fatal(err)
	}
	fmt.Println(result)
}

package main

import (
	"log"

	radixip "github.com/Mwangi-Derrick/radixip/lib/go/adapters/fiber"
	"github.com/gofiber/fiber/v2"
)

func main() {
	middleware, stop, err := radixip.NewFromYAML("policy.yaml", nil)
	if err != nil {
		log.Fatal(err)
	}
	defer stop()
	router := fiber.New()
	router.Use(middleware)
	router.Get("/hello", func(c *fiber.Ctx) error { return c.SendString("hello") })
	log.Print(router.Listen("127.0.0.1:8080"))
}

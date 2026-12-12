package main

import (
	"log"
	"net/http"

	radixip "github.com/Mwangi-Derrick/radixip/lib/go/adapters/echo"
	"github.com/labstack/echo/v4"
)

func main() {
	middleware, stop, err := radixip.NewFromYAML("policy.yaml", nil)
	if err != nil {
		log.Fatal(err)
	}
	defer stop()
	router := echo.New()
	router.IPExtractor = echo.ExtractIPDirect()
	router.Use(middleware)
	router.GET("/hello", func(c echo.Context) error { return c.String(http.StatusOK, "hello") })
	log.Print(router.Start("127.0.0.1:8080"))
}

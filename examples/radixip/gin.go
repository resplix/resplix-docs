package main

import (
	"log"
	"net/http"

	radixip "github.com/Mwangi-Derrick/radixip/lib/go/adapters/gin"
	"github.com/gin-gonic/gin"
)

func main() {
	middleware, stop, err := radixip.NewFromYAML("policy.yaml", nil)
	if err != nil {
		log.Fatal(err)
	}
	defer stop()
	router := gin.New()
	if err := router.SetTrustedProxies(nil); err != nil {
		log.Fatal(err)
	}
	router.Use(middleware)
	router.GET("/hello", func(c *gin.Context) { c.String(http.StatusOK, "hello") })
	log.Print(router.Run("127.0.0.1:8080"))
}

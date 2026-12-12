package main

import (
	"fmt"
	"log"
	"net/http"

	radixip "github.com/Mwangi-Derrick/radixip/lib/go/adapters/chi"
	"github.com/go-chi/chi/v5"
)

func main() {
	middleware, stop, err := radixip.MiddlewareFromYAML("policy.yaml", nil)
	if err != nil {
		log.Fatal(err)
	}
	defer stop()
	router := chi.NewRouter()
	router.Use(middleware)
	router.Get("/hello", func(w http.ResponseWriter, _ *http.Request) {
		fmt.Fprintln(w, "hello")
	})
	log.Print(http.ListenAndServe("127.0.0.1:8080", router))
}

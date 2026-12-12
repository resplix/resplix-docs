package main

import (
	"fmt"
	"log"
	"net/http"

	radixip "github.com/Mwangi-Derrick/radixip/lib/go/adapters/net_http"
)

func newHandler(path string) (http.Handler, func(), error) {
	middleware, stop, err := radixip.MiddlewareFromYAML(path, nil)
	if err != nil {
		return nil, nil, err
	}
	mux := http.NewServeMux()
	mux.HandleFunc("GET /hello", func(w http.ResponseWriter, _ *http.Request) {
		fmt.Fprintln(w, "hello")
	})
	return middleware(mux), stop, nil
}

func main() {
	handler, stop, err := newHandler("policy.yaml")
	if err != nil {
		log.Fatal(err)
	}
	defer stop()
	log.Print(http.ListenAndServe("127.0.0.1:8080", handler))
}

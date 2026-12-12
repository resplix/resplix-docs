package main

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestHTTPDecisions(t *testing.T) {
	handler, stop, err := newHandler("policy.yaml")
	if err != nil {
		t.Fatal(err)
	}
	defer stop()
	for _, want := range []int{http.StatusOK, http.StatusOK, http.StatusTooManyRequests} {
		request := httptest.NewRequest(http.MethodGet, "/hello", nil)
		response := httptest.NewRecorder()
		handler.ServeHTTP(response, request)
		if response.Code != want {
			t.Fatalf("got %d, want %d: %s", response.Code, want, response.Body.String())
		}
	}
}

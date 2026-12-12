package main

import (
	"fmt"
	"log"
	"net"

	radixip "github.com/Mwangi-Derrick/radixip/lib/go/engine"
)

func cidr(value string) *net.IPNet {
	_, prefix, err := net.ParseCIDR(value)
	if err != nil {
		log.Fatal(err)
	}
	return prefix
}

func main() {
	engine := radixip.NewEngineWrapperWithTree(radixip.EngineStandard, radixip.NormalRadixNode, true)
	broad, narrow, ipv6 := cidr("192.0.2.0/24"), cidr("192.0.2.128/25"), cidr("2001:db8::/32")
	for _, entry := range []struct {
		prefix *net.IPNet
		value  string
	}{{broad, "broad"}, {narrow, "specific"}, {ipv6, "ipv6"}} {
		if err := engine.Insert(entry.prefix, *radixip.NewMetadata(entry.value)); err != nil {
			log.Fatal(err)
		}
	}
	if got := engine.Lookup(net.ParseIP("192.0.2.150")); got == nil || got.Value != "specific" {
		log.Fatalf("unexpected longest-prefix match: %+v", got)
	}
	if got := engine.Lookup(net.ParseIP("2001:db8::1")); got == nil || got.Value != "ipv6" {
		log.Fatalf("unexpected IPv6 match: %+v", got)
	}
	if engine.Contains(cidr("192.0.2.192/26")) || !engine.Contains(narrow) {
		log.Fatal("exact-prefix membership failed")
	}
	if engine.Remove(narrow) == nil || engine.Contains(narrow) {
		log.Fatal("prefix removal failed")
	}
	fmt.Printf("%+v\n", engine.Stats())
}

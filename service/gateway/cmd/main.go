package main

import (
	"flag"
	"log"

	"common/envfile"
	"gateway/internal/app"
	"gateway/internal/config"

	"github.com/zeromicro/go-zero/core/conf"
)

var configFile = flag.String("f", "etc/gateway.yaml", "the config file")

func main() {
	flag.Parse()

	var c config.Config
	envfile.Load()
	conf.MustLoad(*configFile, &c, conf.UseEnv())

	a, err := app.New(c)
	if err != nil {
		if a != nil {
			a.Close()
		}
		log.Fatal(err)
	}
	defer a.Close()

	if err := a.RunHTTP(); err != nil {
		log.Println(err)
	}
}

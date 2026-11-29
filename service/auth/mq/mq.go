package main

import (
	"auth/mq/internal/config"
	"auth/mq/internal/listen"
	"auth/mq/internal/svc"
	"common/envfile"
	"context"
	"flag"
	"log"

	"github.com/zeromicro/go-zero/core/conf"
)

var configFile = flag.String("f", "etc/auth.yaml", "the config file")

func main() {
	flag.Parse()

	var c config.Config
	envfile.Load()
	conf.MustLoad(*configFile, &c, conf.UseEnv())
	svcCtx := svc.NewServiceContext(c)

	if err := listen.Start(context.Background(), svcCtx); err != nil {
		log.Fatal(err)
	}
}

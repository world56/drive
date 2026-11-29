package main

import (
	"common/envfile"
	"context"
	"flag"
	"log"
	"storage/mq/internal/config"
	"storage/mq/internal/listen"
	"storage/mq/internal/svc"

	"github.com/zeromicro/go-zero/core/conf"
)

var configFile = flag.String("f", "etc/storage.yaml", "the config file")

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

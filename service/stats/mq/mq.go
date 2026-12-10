package main

import (
	"context"
	"flag"
	"log"
	"stats/mq/internal/config"
	"stats/mq/internal/listen"
	"stats/mq/internal/svc"

	"common/envfile"

	"github.com/zeromicro/go-zero/core/conf"
)

var configFile = flag.String("f", "etc/stats.yaml", "the config file")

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

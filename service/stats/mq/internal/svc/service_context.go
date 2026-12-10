package svc

import (
	"stats/mq/internal/config"

	rabbitmq "common/rabbitmq"
	"common/rdb"

	"github.com/redis/go-redis/v9"
	"github.com/zeromicro/go-zero/core/logx"
)

type ServiceContext struct {
	Config   config.Config
	Redis    *redis.Client
	RabbitMQ *rabbitmq.Client
}

func NewServiceContext(c config.Config) *ServiceContext {
	redis, err := rdb.InitRedis(c.RedisUrl)
	logx.Must(err)

	mq, err := rabbitmq.Open(c.RabbitMqUrl, "stats-mq", []rabbitmq.Binding{
		{Kind: "direct", Exchange: "stats", Queue: "stats-count", RoutingKey: "stats-count"},
		{Kind: "direct", Exchange: "stats", Queue: "stats-access", RoutingKey: "stats-access"},
	})
	logx.Must(err)

	return &ServiceContext{
		Config:   c,
		Redis:    redis,
		RabbitMQ: mq,
	}
}

package svc

import (
	"context"

	"asset/rpc/internal/config"
	"common/databases"
	"common/idgen"
	rabbitmq "common/rabbitmq"
	"common/rdb"

	"github.com/redis/go-redis/v9"
	"github.com/zeromicro/go-zero/core/logx"
	"gorm.io/gorm"
)

type ServiceContext struct {
	Config   config.Config
	DB       *gorm.DB
	Redis    *redis.Client
	RabbitMQ *rabbitmq.Client
}

func NewServiceContext(c config.Config) *ServiceContext {
	redis, err := rdb.InitRedis(c.RedisUrl)
	logx.Must(err)
	logx.Must(idgen.HoldSnowflake(context.Background(), redis))

	db, err := databases.InitPostgresSQL(c.PostgresDSN)
	logx.Must(err)

	mq, err := rabbitmq.Open(c.RabbitMqUrl, "asset", []rabbitmq.Binding{
		{Kind: "direct", Exchange: "log", Queue: "log-create", RoutingKey: "log-create"},
		{Kind: "direct", Exchange: "resource", Queue: "resource-upload", RoutingKey: "resource-upload"},
		{Kind: "direct", Exchange: "resource", Queue: "resource-remove", RoutingKey: "resource-remove"},
		{Kind: "direct", Exchange: "stats", Queue: "stats-count", RoutingKey: "stats-count"},
	})
	logx.Must(err)

	return &ServiceContext{
		Config:   c,
		DB:       db,
		RabbitMQ: mq,
		Redis:    redis,
	}
}

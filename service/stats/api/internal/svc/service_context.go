// Code scaffolded by goctl. Safe to edit.
// goctl 1.10.2

package svc

import (
	favoriteclient "asset/rpc/client/favorite"
	resourceclient "asset/rpc/client/resource"
	interceptorclient "common/interceptor/client"
	"common/rdb"
	"stats/api/internal/config"
	statsclient "stats/rpc/client/stats"
	storageclient "storage/rpc/client/storage"

	"github.com/redis/go-redis/v9"
	"github.com/zeromicro/go-zero/core/logx"
	"github.com/zeromicro/go-zero/zrpc"
)

type ServiceContext struct {
	Config      config.Config
	Redis       *redis.Client
	StatsRpc    statsclient.Stats
	StorageRpc  storageclient.Storage
	ResourceRpc resourceclient.Resource
	FavoriteRpc favoriteclient.Favorite
}

func NewServiceContext(c config.Config) *ServiceContext {
	redis, err := rdb.InitRedis(c.RedisUrl)
	logx.Must(err)

	statsCli := zrpc.MustNewClient(c.StatsRpc, zrpc.WithUnaryClientInterceptor(interceptorclient.UnaryUser))
	assetCli := zrpc.MustNewClient(c.AssetRpc, zrpc.WithUnaryClientInterceptor(interceptorclient.UnaryUser))
	storageCli := zrpc.MustNewClient(c.StorageRpc, zrpc.WithUnaryClientInterceptor(interceptorclient.UnaryUser))

	return &ServiceContext{
		Config:      c,
		Redis:       redis,
		StatsRpc:    statsclient.NewStats(statsCli),
		StorageRpc:  storageclient.NewStorage(storageCli),
		ResourceRpc: resourceclient.NewResource(assetCli),
		FavoriteRpc: favoriteclient.NewFavorite(assetCli),
	}
}

// Code scaffolded by goctl. Safe to edit.
// goctl 1.10.2

package svc

import (
	"asset/api/internal/config"
	"asset/api/internal/middleware"
	favoriteclient "asset/rpc/client/favorite"
	recycleclient "asset/rpc/client/recycle"
	resourceclient "asset/rpc/client/resource"
	userclient "auth/rpc/client/user"
	interceptorclient "common/interceptor/client"

	"github.com/zeromicro/go-zero/rest"
	"github.com/zeromicro/go-zero/zrpc"
)

type ServiceContext struct {
	Config      config.Config
	RoleGuard   rest.Middleware
	RecycleRpc  recycleclient.Recycle
	ResourceRpc resourceclient.Resource
	FavoriteRpc favoriteclient.Favorite
	UserRpc     userclient.User
}

func NewServiceContext(c config.Config) *ServiceContext {
	authRpc := zrpc.MustNewClient(c.AuthRpc, zrpc.WithUnaryClientInterceptor(interceptorclient.UnaryUser))
	assetRpc := zrpc.MustNewClient(c.AssetRpc, zrpc.WithUnaryClientInterceptor(interceptorclient.UnaryUser))

	return &ServiceContext{
		Config:      c,
		UserRpc:     userclient.NewUser(authRpc),
		RecycleRpc:  recycleclient.NewRecycle(assetRpc),
		ResourceRpc: resourceclient.NewResource(assetRpc),
		FavoriteRpc: favoriteclient.NewFavorite(assetRpc),
		RoleGuard:   middleware.NewRoleGuardMiddleware().Handle,
	}
}

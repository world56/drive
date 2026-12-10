// Code scaffolded by goctl. Safe to edit.
// goctl 1.10.2

package logic

import (
	"context"
	"encoding/json"
	"time"

	"stats/api/internal/svc"
	"stats/api/internal/types"

	"google.golang.org/protobuf/types/known/emptypb"

	"github.com/zeromicro/go-zero/core/logx"
)

type GetFavoriteLogic struct {
	logx.Logger
	ctx    context.Context
	svcCtx *svc.ServiceContext
}

func NewGetFavoriteLogic(ctx context.Context, svcCtx *svc.ServiceContext) *GetFavoriteLogic {
	return &GetFavoriteLogic{
		Logger: logx.WithContext(ctx),
		ctx:    ctx,
		svcCtx: svcCtx,
	}
}

func (l *GetFavoriteLogic) GetFavorite() (resp *types.FavoriteResp, err error) {
	var favorite []cacheResourceItem
	list, err := l.svcCtx.Redis.Get(l.ctx, "drive:favorite").Bytes()
	if err == nil {
		if json.Unmarshal(list, &favorite) == nil && len(favorite) > 0 {
			return &types.FavoriteResp{List: toFavoriteItems(favorite)}, nil
		}
	}

	data, err := l.svcCtx.FavoriteRpc.GetFavoriteTrend(l.ctx, &emptypb.Empty{})
	if err != nil {
		l.Errorf("@-ERROR asset-rpc GetFavoriteTrend failed: %v", err)
		return nil, err
	}

	favorite = make([]cacheResourceItem, 0, len(data.List))
	for _, val := range data.List {
		favorite = append(favorite, cacheResourceItem{
			ID:       val.Id,
			Type:     val.Type,
			FullName: val.FullName,
			ParentID: val.ParentId,
			Count:    val.GetCount(),
		})
	}

	j, err := json.Marshal(favorite)
	if err != nil {
		return nil, err
	}
	if err := l.svcCtx.Redis.Set(l.ctx, "drive:favorite", j, time.Minute).Err(); err != nil {
		l.Errorf("@-ERROR redis Set drive:favorite failed: %v", err)
		return nil, err
	}

	return &types.FavoriteResp{List: toFavoriteItems(favorite)}, nil
}

func toFavoriteItems(items []cacheResourceItem) []types.FavoriteItem {
	list := make([]types.FavoriteItem, 0, len(items))
	for _, val := range items {
		list = append(list, types.FavoriteItem{
			ID:       val.ID,
			FullName: val.FullName,
			ParentID: val.ParentID,
			Type:     val.Type,
			Count:    val.Count,
		})
	}
	return list
}

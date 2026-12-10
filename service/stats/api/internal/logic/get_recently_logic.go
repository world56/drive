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

type cacheResourceItem struct {
	ID       int64  `json:"id"`
	FullName string `json:"full_name"`
	ParentID *int64 `json:"parent_id"`
	Type     int32  `json:"type"`
	Count    int64  `json:"count"`
}

type GetRecentlyLogic struct {
	logx.Logger
	ctx    context.Context
	svcCtx *svc.ServiceContext
}

func NewGetRecentlyLogic(ctx context.Context, svcCtx *svc.ServiceContext) *GetRecentlyLogic {
	return &GetRecentlyLogic{
		Logger: logx.WithContext(ctx),
		ctx:    ctx,
		svcCtx: svcCtx,
	}
}

func (l *GetRecentlyLogic) GetRecently() (resp *types.ResourceResp, err error) {
	var recently []cacheResourceItem
	list, err := l.svcCtx.Redis.Get(l.ctx, "drive:recently").Bytes()
	if err == nil {
		if json.Unmarshal(list, &recently) == nil && len(recently) > 0 {
			return &types.ResourceResp{List: toResourceItems(recently)}, nil
		}
	}

	data, err := l.svcCtx.ResourceRpc.GetRecently(l.ctx, &emptypb.Empty{})
	if err != nil {
		l.Errorf("@-ERROR asset-rpc GetRecently failed: %v", err)
		return nil, err
	}

	recently = make([]cacheResourceItem, 0, len(data.List))
	for _, val := range data.List {
		recently = append(recently, cacheResourceItem{
			ID:       val.Id,
			Type:     val.Type,
			FullName: val.FullName,
			ParentID: val.ParentId,
		})
	}

	j, err := json.Marshal(recently)
	if err != nil {
		return nil, err
	}
	if err := l.svcCtx.Redis.Set(l.ctx, "drive:recently", j, time.Minute).Err(); err != nil {
		l.Errorf("@-ERROR redis Set drive:recently failed: %v", err)
		return nil, err
	}

	return &types.ResourceResp{List: toResourceItems(recently)}, nil
}

func toResourceItems(items []cacheResourceItem) []types.ResourceItem {
	list := make([]types.ResourceItem, 0, len(items))
	for _, val := range items {
		list = append(list, types.ResourceItem{
			ID:       val.ID,
			FullName: val.FullName,
			ParentID: val.ParentID,
			Type:     val.Type,
		})
	}
	return list
}

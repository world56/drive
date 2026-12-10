// Code scaffolded by goctl. Safe to edit.
// goctl 1.10.2

package logic

import (
	"context"
	"strconv"

	"stats/api/internal/svc"
	"stats/api/internal/types"

	"google.golang.org/protobuf/types/known/emptypb"

	"github.com/zeromicro/go-zero/core/logx"
)

type GetStorageLogic struct {
	logx.Logger
	ctx    context.Context
	svcCtx *svc.ServiceContext
}

func NewGetStorageLogic(ctx context.Context, svcCtx *svc.ServiceContext) *GetStorageLogic {
	return &GetStorageLogic{
		Logger: logx.WithContext(ctx),
		ctx:    ctx,
		svcCtx: svcCtx,
	}
}

func (l *GetStorageLogic) GetStorage() (resp *types.StorageUsageResp, err error) {
	use, err := l.svcCtx.StorageRpc.GetSpaceUsage(l.ctx, &emptypb.Empty{})
	if err != nil {
		l.Errorf("@-ERROR storage-rpc GetSpaceUsage failed: %v", err)
		return nil, err
	}

	data, err := l.svcCtx.Redis.HGetAll(l.ctx, "drive:storage").Result()
	if err != nil {
		l.Errorf("@-ERROR redis HGetAll drive:storage failed: %v", err)
		return nil, err
	}

	resp = &types.StorageUsageResp{
		Free:  uint64(use.GetFree()),
		Used:  uint64(use.GetUsed()),
		Total: uint64(use.GetTotal()),
	}

	if len(data) == 0 {
		count, err := l.svcCtx.ResourceRpc.GetCount(l.ctx, &emptypb.Empty{})
		if err != nil {
			l.Errorf("@-ERROR asset-rpc GetCount failed: %v", err)
			return nil, err
		}

		if len(count.GetCount()) > 0 {
			fields := make(map[string]interface{}, len(count.GetCount()))
			for k, v := range count.GetCount() {
				fields[k] = v
			}
			if err := l.svcCtx.Redis.HSet(l.ctx, "drive:storage", fields).Err(); err != nil {
				l.Errorf("@-ERROR redis HSet drive:storage failed: %v", err)
				return nil, err
			}
		}
		resp.Storage = count.GetCount()
		return resp, nil
	}

	storage := make(map[string]int64, len(data))
	for key, value := range data {
		n, err := strconv.ParseInt(value, 10, 64)
		if err != nil {
			return nil, err
		}
		storage[key] = n
	}
	resp.Storage = storage
	return resp, nil
}

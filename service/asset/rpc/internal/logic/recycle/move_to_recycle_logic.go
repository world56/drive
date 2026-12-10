package recyclelogic

import (
	authpb "auth/rpc/pb"
	rabbitmq "common/rabbitmq"
	utils "common/utils/jsonstring"
	"context"
	"time"

	"asset/rpc/internal/enum"
	resourcelogic "asset/rpc/internal/logic/resource"
	"asset/rpc/internal/model"
	"asset/rpc/internal/svc"
	"asset/rpc/pb"
	"common/ctxdata"
	"errors"

	"google.golang.org/protobuf/types/known/emptypb"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"

	"github.com/zeromicro/go-zero/core/logx"
)

type MoveToRecycleLogic struct {
	ctx    context.Context
	svcCtx *svc.ServiceContext
	logx.Logger
}

func NewMoveToRecycleLogic(ctx context.Context, svcCtx *svc.ServiceContext) *MoveToRecycleLogic {
	return &MoveToRecycleLogic{
		ctx:    ctx,
		svcCtx: svcCtx,
		Logger: logx.WithContext(ctx),
	}
}

func (l *MoveToRecycleLogic) MoveToRecycle(in *pb.UpdateRecyclesReq) (*emptypb.Empty, error) {
	var affected []model.Resource
	user := ctxdata.UserInfo(l.ctx)
	if user.Id == 0 {
		return nil, errors.New("invalid user id")
	}

	if err := l.svcCtx.DB.WithContext(l.ctx).Transaction(func(t *gorm.DB) error {
		resources := make([]model.Recycle, 0, len(in.Ids))
		for _, id := range in.Ids {
			resources = append(resources, model.Recycle{UserId: user.Id, ResourceId: id})
		}
		if err := t.Clauses(clause.OnConflict{DoNothing: true}).Create(&resources).Error; err != nil {
			return err
		}
		var err error
		resourceUpdate := resourcelogic.NewUpdateResourceLogic(l.ctx, l.svcCtx)
		affected, err = resourceUpdate.UpdateResourceStatus(l.ctx, t, in.Ids, enum.ResourceRecycled)
		return err
	}); err != nil {
		return nil, err
	}

	l.svcCtx.RabbitMQ.Publish(l.ctx, rabbitmq.PublishOptions{
		Exchange:    "log",
		RoutingKey:  "log-create",
		ContentType: "application/protobuf",
		Message: &authpb.CreateLogReq{
			OperatorId: user.Id,
			CreateTime: time.Now().UnixMilli(),
			Desc:       utils.ToDescString(affected),
			Event:      enum.LogEventResourceToRecycle,
		},
	})

	return &emptypb.Empty{}, nil
}

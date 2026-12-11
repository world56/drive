// Code scaffolded by goctl. Safe to edit.
// goctl 1.10.2

package logic

import (
	"context"
	"net/http"
	"time"

	resourceclient "asset/rpc/client/resource"
	assetpb "asset/rpc/pb"
	authpb "auth/rpc/pb"
	"common/ctxdata"
	rabbitmq "common/rabbitmq"
	utils "common/utils/jsonstring"
	"storage/api/internal/enum"
	"storage/api/internal/pkg/stream"
	"storage/api/internal/svc"
	"storage/api/internal/types"

	amqp "github.com/rabbitmq/amqp091-go"
	"github.com/zeromicro/go-zero/core/logx"
)

type DownloadObjectResourceReqLogic struct {
	logx.Logger
	ctx    context.Context
	svcCtx *svc.ServiceContext
}

func NewDownloadObjectResourceReqLogic(ctx context.Context, svcCtx *svc.ServiceContext) *DownloadObjectResourceReqLogic {
	return &DownloadObjectResourceReqLogic{
		Logger: logx.WithContext(ctx),
		ctx:    ctx,
		svcCtx: svcCtx,
	}
}

func (l *DownloadObjectResourceReqLogic) DownloadObjectResourceReq(w http.ResponseWriter, r *http.Request, req *types.DownloadObjectResourceReq) error {
	resource, err := l.svcCtx.AssetRpc.GetResource(l.ctx, &resourceclient.GetResourceReq{Id: req.Id})
	if err != nil {
		l.Errorf("@-ERROR asset-rpc GetResource failed: id=%d, err=%v", req.Id, err)
		return err
	}

	userID := ctxdata.UserID(l.ctx)
	l.svcCtx.RabbitMQ.Publish(l.ctx, rabbitmq.PublishOptions{
		Exchange:    "resource",
		RoutingKey:  "resource-count",
		ContentType: "application/protobuf",
		Headers:     amqp.Table{"UserID": userID},
		Message:     &assetpb.UpdateResourceDownloadCountReq{Id: req.Id},
	})
	l.svcCtx.RabbitMQ.Publish(l.ctx, rabbitmq.PublishOptions{
		Exchange:    "log",
		RoutingKey:  "log-create",
		ContentType: "application/protobuf",
		Message: &authpb.CreateLogReq{
			CreateTime: time.Now().UnixMilli(),
			OperatorId: ctxdata.UserInfo(l.ctx).Id,
			Desc:       utils.ToDescString(resource),
			Event:      enum.LogEventResourceDownload,
		},
	})

	return stream.ServeObject(
		l.ctx, l.svcCtx.Minio, l.svcCtx.Config.MINIO_BUCKET,
		w, r, resource.GetObjectName(), resource.GetFullName(), "attachment",
	)
}

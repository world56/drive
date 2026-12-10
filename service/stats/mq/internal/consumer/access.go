package consumer

import (
	"context"
	"time"

	rabbitmq "common/rabbitmq"
	"stats/mq/internal/svc"
	"stats/rpc/pb"

	amqp "github.com/rabbitmq/amqp091-go"
	"github.com/zeromicro/go-zero/core/logx"
	"google.golang.org/protobuf/proto"
)

type AccessConsumer struct {
	ctx    context.Context
	svcCtx *svc.ServiceContext
}

func NewAccessConsumer(ctx context.Context, svcCtx *svc.ServiceContext) *AccessConsumer {
	return &AccessConsumer{
		ctx:    ctx,
		svcCtx: svcCtx,
	}
}

func (l *AccessConsumer) Consume(ctx context.Context, d amqp.Delivery) error {
	var req pb.UpdateAccessReq
	if err := proto.Unmarshal(d.Body, &req); err != nil {
		logx.Errorf("@-ERROR stats-mq access Unmarshal failed: %v", err)
		return rabbitmq.ErrInvalidMessage
	}
	return l.updateAccess(ctx, &req)
}

func (l *AccessConsumer) updateAccess(ctx context.Context, in *pb.UpdateAccessReq) error {
	userId := in.GetUserId()
	if userId == "" {
		return nil
	}

	key := "drive:use:" + time.Now().Format("01-02")
	if _, err := l.svcCtx.Redis.SAdd(ctx, key, userId).Result(); err != nil {
		logx.Errorf("@-ERROR stats-mq access SAdd failed: userId=%s, err=%v", userId, err)
		return err
	}

	now := time.Now()
	end := time.Date(now.Year(), now.Month(), now.Day()+14, 0, 0, 0, 0, now.Location())
	if err := l.svcCtx.Redis.Expire(ctx, key, time.Until(end)).Err(); err != nil {
		logx.Errorf("@-ERROR stats-mq access Expire failed: key=%s, err=%v", key, err)
		return err
	}

	return nil
}

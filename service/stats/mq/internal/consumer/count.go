package consumer

import (
	"context"
	"errors"
	"strconv"
	"time"

	rabbitmq "common/rabbitmq"
	"stats/mq/internal/svc"
	"stats/rpc/pb"

	amqp "github.com/rabbitmq/amqp091-go"
	"github.com/redis/go-redis/v9"
	"github.com/zeromicro/go-zero/core/logx"
	"google.golang.org/protobuf/proto"
)

const countDedupTTL = 24 * time.Hour

type CountConsumer struct {
	ctx    context.Context
	svcCtx *svc.ServiceContext
}

func NewCountConsumer(ctx context.Context, svcCtx *svc.ServiceContext) *CountConsumer {
	return &CountConsumer{
		ctx:    ctx,
		svcCtx: svcCtx,
	}
}

func (l *CountConsumer) Consume(ctx context.Context, d amqp.Delivery) error {
	var req pb.UpdateResourceReq
	if err := proto.Unmarshal(d.Body, &req); err != nil {
		logx.Errorf("@-ERROR stats-mq stats-count Unmarshal failed: %v", err)
		return rabbitmq.ErrInvalidMessage
	}
	return l.updateCount(ctx, d.MessageId, &req)
}

func (l *CountConsumer) updateCount(ctx context.Context, messageID string, in *pb.UpdateResourceReq) error {
	var sign int32
	switch in.Calculation {
	case "ADD":
		sign = 1
	case "REDUCE":
		sign = -1
	default:
		logx.Errorf("@-ERROR stats-mq stats-count invalid calculation: %s", in.Calculation)
		return rabbitmq.ErrInvalidMessage
	}

	dedupKey := ""
	if messageID != "" {
		dedupKey = "drive:stats:dedup:stats-count:" + messageID
		claimed, err := l.svcCtx.Redis.SetNX(ctx, dedupKey, "1", countDedupTTL).Result()
		if err != nil {
			logx.Errorf("@-ERROR stats-mq stats-count dedup SetNX failed: messageId=%s, err=%v", messageID, err)
			return err
		}
		if !claimed {
			return nil
		}
	}

	if err := l.applyCount(ctx, sign, in.Count); err != nil {
		if dedupKey != "" {
			if delErr := l.svcCtx.Redis.Del(ctx, dedupKey).Err(); delErr != nil {
				logx.Errorf("@-ERROR stats-mq stats-count dedup Del failed: key=%s, err=%v", dedupKey, delErr)
			}
		}
		return err
	}
	return nil
}

func (l *CountConsumer) applyCount(ctx context.Context, sign int32, counts map[int32]int32) error {
	for resourceType, resourceCount := range counts {
		if resourceCount <= 0 {
			continue
		}

		key := strconv.FormatInt(int64(resourceType), 10)
		count, err := l.svcCtx.Redis.HGet(ctx, "drive:storage", key).Result()
		if err == redis.Nil {
			count = "0"
		} else if err != nil {
			logx.Errorf("@-ERROR stats-mq stats-count HGet failed: key=%s, err=%v", key, err)
			return err
		}

		total, err := strconv.ParseInt(count, 10, 32)
		if err != nil {
			logx.Errorf("@-ERROR stats-mq stats-count parse failed: key=%s, value=%s, err=%v", key, count, err)
			return errors.New("@-ERROR stats-mq stats-count parse failed")
		}

		next := int32(total) + sign*resourceCount
		if next < 0 {
			next = 0
		}

		if _, err = l.svcCtx.Redis.HSet(ctx, "drive:storage", key, next).Result(); err != nil {
			logx.Errorf("@-ERROR stats-mq stats-count HSet failed: key=%s, err=%v", key, err)
			return err
		}
	}
	return nil
}

package listen

import (
	"context"
	"log"
	"stats/mq/internal/consumer"
	"stats/mq/internal/svc"

	"golang.org/x/sync/errgroup"
)

func Start(ctx context.Context, svcCtx *svc.ServiceContext) error {
	count := consumer.NewCountConsumer(ctx, svcCtx)
	access := consumer.NewAccessConsumer(ctx, svcCtx)

	g, _ := errgroup.WithContext(ctx)

	g.Go(func() error {
		log.Printf("mq consumer starting: stats-count")
		return svcCtx.RabbitMQ.Serve("stats-count", "stats-count", count.Consume)
	})

	g.Go(func() error {
		log.Printf("mq consumer starting: stats-access")
		return svcCtx.RabbitMQ.Serve("stats-access", "stats-access", access.Consume)
	})

	return g.Wait()
}

# syntax=docker/dockerfile:1

FROM --platform=$BUILDPLATFORM golang:1.27-alpine AS builder

ARG TARGETOS
ARG TARGETARCH
ARG GOPROXY=https://goproxy.cn,direct
ENV GOPROXY=${GOPROXY} \
    CGO_ENABLED=0

WORKDIR /src
COPY common/go.mod common/go.sum /src/common/
COPY service/auth/go.mod service/auth/go.sum /src/service/auth/
COPY service/storage/go.mod service/storage/go.sum /src/service/storage/
COPY service/stats/go.mod service/stats/go.sum /src/service/stats/
COPY service/asset/go.mod service/asset/go.sum /src/service/asset/

WORKDIR /src/service/asset
RUN --mount=type=cache,target=/go/pkg/mod go mod download

COPY common /src/common
COPY service/auth /src/service/auth
COPY service/storage /src/service/storage
COPY service/stats /src/service/stats
COPY service/asset /src/service/asset

RUN --mount=type=cache,target=/go/pkg/mod \
    --mount=type=cache,target=/root/.cache/go-build \
    export GOOS="${TARGETOS:-linux}" GOARCH="${TARGETARCH:-amd64}" \
    && go build -trimpath -ldflags="-s -w" -o /out/api ./api \
    && go build -trimpath -ldflags="-s -w" -o /out/rpc ./rpc \
    && go build -trimpath -ldflags="-s -w" -o /out/mq ./mq

FROM alpine:3.22

RUN apk add --no-cache ca-certificates tzdata \
    && addgroup -g 1000 -S app \
    && adduser -S -D -H -u 1000 -G app app
ENV TZ=Asia/Shanghai

COPY --from=builder --chown=app:app /out/api /app/api/api
COPY --chown=app:app service/asset/api/etc/asset-api.yaml /app/api/etc/asset-api.yaml
COPY --from=builder --chown=app:app /out/rpc /app/rpc/rpc
COPY --chown=app:app service/asset/rpc/etc/asset.yaml /app/rpc/etc/asset.yaml
COPY --from=builder --chown=app:app /out/mq /app/mq/mq
COPY --chown=app:app service/asset/mq/etc/asset.yaml /app/mq/etc/asset.yaml
COPY --chown=app:app deploy/container/start.sh /app/start.sh
RUN chmod 755 /app/start.sh \
    && sed -i \
        -e 's#127.0.0.1:2011#auth:2011#' \
        -e 's#127.0.0.1:2031#stats:2031#' \
        /app/rpc/etc/asset.yaml /app/mq/etc/asset.yaml

USER app
WORKDIR /app
EXPOSE 2002 2021
CMD ["/app/start.sh", "asset.rpc", "/app/rpc/rpc", "/app/rpc/etc/asset.yaml", "asset.mq", "/app/mq/mq", "/app/mq/etc/asset.yaml", "asset.api", "/app/api/api", "/app/api/etc/asset-api.yaml"]

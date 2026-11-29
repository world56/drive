# syntax=docker/dockerfile:1

FROM --platform=$BUILDPLATFORM golang:1.27-alpine AS builder

ARG TARGETOS
ARG TARGETARCH
ARG GOPROXY=https://goproxy.cn,direct
ENV GOPROXY=${GOPROXY} \
    CGO_ENABLED=0

WORKDIR /src
COPY common/go.mod common/go.sum /src/common/
COPY service/asset/go.mod service/asset/go.sum /src/service/asset/
COPY service/auth/go.mod service/auth/go.sum /src/service/auth/
COPY service/storage/go.mod service/storage/go.sum /src/service/storage/

WORKDIR /src/service/storage
RUN --mount=type=cache,target=/go/pkg/mod go mod download

COPY common /src/common
COPY service/asset /src/service/asset
COPY service/auth /src/service/auth
COPY service/storage /src/service/storage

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
COPY --chown=app:app service/storage/api/etc/storage-api.yaml /app/api/etc/storage-api.yaml
COPY --from=builder --chown=app:app /out/rpc /app/rpc/rpc
COPY --chown=app:app service/storage/rpc/etc/storage.yaml /app/rpc/etc/storage.yaml
COPY --from=builder --chown=app:app /out/mq /app/mq/mq
COPY --chown=app:app service/storage/mq/etc/storage.yaml /app/mq/etc/storage.yaml
COPY --chown=app:app deploy/container/start.sh /app/start.sh
RUN chmod 755 /app/start.sh \
    && sed -i 's#127.0.0.1:2021#asset:2021#' \
        /app/api/etc/storage-api.yaml /app/rpc/etc/storage.yaml

USER app
WORKDIR /app
EXPOSE 2004 8081
CMD ["/app/start.sh", "storage.rpc", "/app/rpc/rpc", "/app/rpc/etc/storage.yaml", "storage.mq", "/app/mq/mq", "/app/mq/etc/storage.yaml", "storage.api", "/app/api/api", "/app/api/etc/storage-api.yaml"]

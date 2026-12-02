# syntax=docker/dockerfile:1

FROM node:22-alpine AS web

WORKDIR /web
COPY web/package.json web/package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci
COPY web /web
RUN npx vite build

FROM --platform=$BUILDPLATFORM golang:1.27-alpine AS builder

ARG TARGETOS
ARG TARGETARCH
ARG GOPROXY=https://goproxy.cn,direct
ENV GOPROXY=${GOPROXY} \
    CGO_ENABLED=0

WORKDIR /src
COPY common/go.mod common/go.sum /src/common/
COPY service/gateway/go.mod service/gateway/go.sum /src/service/gateway/

WORKDIR /src/service/gateway
RUN --mount=type=cache,target=/go/pkg/mod go mod download

COPY common /src/common
COPY service/gateway /src/service/gateway

RUN --mount=type=cache,target=/go/pkg/mod \
    --mount=type=cache,target=/root/.cache/go-build \
    GOOS="${TARGETOS:-linux}" GOARCH="${TARGETARCH:-amd64}" \
    go build -trimpath -ldflags="-s -w" -o /out/gateway ./cmd

FROM alpine:3.22

RUN apk add --no-cache ca-certificates tzdata \
    && addgroup -g 1000 -S app \
    && adduser -S -D -H -u 1000 -G app app
ENV TZ=Asia/Shanghai \
    WEB_ROOT=/app/web

COPY --from=builder --chown=app:app /out/gateway /app/gateway
COPY --chown=app:app service/gateway/etc/gateway.yaml /app/etc/gateway.yaml
RUN sed -i \
        -e 's#Auth: http://127.0.0.1:2001#Auth: http://auth:2001#' \
        -e 's#Asset: http://127.0.0.1:2002#Asset: http://asset:2002#' \
        -e 's#Stats: http://127.0.0.1:2003#Stats: http://stats:2003#' \
        -e 's#Storage: http://127.0.0.1:2004#Storage: http://storage:2004#' \
        /app/etc/gateway.yaml
COPY --from=web --chown=app:app /web/dist /app/web

USER app
WORKDIR /app
EXPOSE 2000
CMD ["./gateway", "-f", "etc/gateway.yaml"]

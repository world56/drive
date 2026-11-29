package middleware

import (
	"context"
	"crypto/rand"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"log/slog"
	"net"
	"net/http"
	"os"
	"strconv"
	"time"

	chimw "github.com/go-chi/chi/v5/middleware"
)

type ctxKey int

const upstreamKey ctxKey = 1

// 上游请求信息，供 access log 使用
type Upstream struct {
	Addr   string
	Status int
	Time   time.Duration
}

func WithUpstream(ctx context.Context) (context.Context, *Upstream) {
	u := &Upstream{}
	return context.WithValue(ctx, upstreamKey, u), u
}

func UpstreamFrom(ctx context.Context) *Upstream {
	u, _ := ctx.Value(upstreamKey).(*Upstream)
	return u
}

func NewLogger() *slog.Logger {
	return slog.New(slog.NewJSONHandler(os.Stdout, nil)).With("app", "gateway")
}

// 请求 ID
func RequestID(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		id := r.Header.Get(chimw.RequestIDHeader)
		if id == "" {
			var b [8]byte
			_, _ = rand.Read(b[:])
			id = hex.EncodeToString(b[:])
		}

		ctx := context.WithValue(r.Context(), chimw.RequestIDKey, id)
		w.Header().Set(chimw.RequestIDHeader, id)
		next.ServeHTTP(w, r.WithContext(ctx))
	})
}

// 访问日志
func AccessLog(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		start := time.Now()
		ctx, _ := WithUpstream(r.Context())
		r = r.WithContext(ctx)

		ww := chimw.NewWrapResponseWriter(w, r.ProtoMajor)
		next.ServeHTTP(ww, r)

		status := ww.Status()
		if status == 0 {
			status = 200
		}

		upAddr, upStatus, upTime := "-", "-", "-"
		if u := UpstreamFrom(r.Context()); u != nil && u.Addr != "" {
			upAddr = u.Addr
			if u.Status > 0 {
				upStatus = strconv.Itoa(u.Status)
			}
			upTime = fmt.Sprintf("%.3f", u.Time.Seconds())
		}

		_ = json.NewEncoder(os.Stdout).Encode(map[string]interface{}{
			"time":       start.Format(time.RFC3339),
			"client":     clientIP(r),
			"method":     r.Method,
			"path":       r.URL.RequestURI(),
			"status":     status,
			"bytes":      ww.BytesWritten(),
			"req":        time.Since(start).Seconds(),
			"upstream":   upAddr,
			"up":         upStatus,
			"up_time":    upTime,
			"request_id": chimw.GetReqID(r.Context()),
		})
	})
}

func clientIP(r *http.Request) string {
	if ip := chimw.GetClientIP(r.Context()); ip != "" {
		return ip
	}

	host, _, err := net.SplitHostPort(r.RemoteAddr)
	if err != nil {
		return r.RemoteAddr
	}
	return host
}

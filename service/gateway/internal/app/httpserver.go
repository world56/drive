package app

import (
	"fmt"
	"gateway/internal/config"
	"gateway/internal/middleware"
	"gateway/internal/proxy"
	"log/slog"
	"net/http"
	"net/http/httputil"
	"net/url"
	"os"
	"path"
	"path/filepath"
	"strings"

	"github.com/go-chi/chi/v5"
	chimw "github.com/go-chi/chi/v5/middleware"
	"github.com/go-chi/cors"
)

func (a *App) RunHTTP() error {
	a.log.Info("listening", "addr", a.Config.Addr())
	return a.http.ListenAndServe()
}

func (a *App) buildHandler() (http.Handler, error) {
	auth := middleware.NewAuth(a.Redis, a.Config.JwtSecret)
	tr := proxy.SharedTransport()

	r := chi.NewRouter()
	r.Use(middleware.RequestID)
	r.Use(chimw.ClientIPFromRemoteAddr)
	r.Use(chimw.Recoverer)
	r.Use(middleware.AccessLog)
	r.Use(cors.Handler(cors.Options{
		AllowedOrigins:   []string{"*"},
		AllowCredentials: true,
		AllowedMethods:   []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"},
		AllowedHeaders:   []string{"*"},
	}))

	for _, route := range a.Config.Routes() {
		if route.Upstream == "" {
			return nil, fmt.Errorf("empty upstream for %s", route.Prefix)
		}

		h, err := proxy.New(route, tr)
		if err != nil {
			return nil, err
		}

		if route.Auth {
			h = auth.Handle(route.Whitelist)(h)
		}

		r.Handle(route.Prefix, h)
		r.Handle(route.Prefix+"/*", h)
		slog.Info("route", "prefix", route.Prefix, "upstream", route.Upstream)
	}

	if err := mountPreview(r, a.Config.Upstream.Asset, tr); err != nil {
		return nil, err
	}
	if err := mountFilePreview(r, auth, a.Config.Upstream, tr); err != nil {
		return nil, err
	}
	mountWeb(r, webRoot())

	return r, nil
}

func webRoot() string {
	if dir := os.Getenv("WEB_ROOT"); dir != "" {
		return dir
	}
	return "/app/web"
}

func mountFilePreview(r chi.Router, auth *middleware.Auth, up config.Upstream, tr http.RoundTripper) error {
	if up.Preview == "" {
		return nil
	}

	fileBase := up.PreviewFile
	if fileBase == "" {
		fileBase = up.Storage
	}

	h, err := proxy.NewFilePreview(up.Preview, fileBase, tr)
	if err != nil {
		return err
	}
	h = auth.Handle(nil)(h)
	r.Handle("/api/preview", h)
	r.Handle("/api/preview/*", h)
	slog.Info("route", "prefix", "/api/preview", "upstream", up.Preview)
	return nil
}

func mountPreview(r chi.Router, upstream string, tr http.RoundTripper) error {
	if upstream == "" {
		return nil
	}
	target, err := url.Parse(upstream)
	if err != nil {
		return err
	}

	rp := &httputil.ReverseProxy{
		Transport: tr,
		Rewrite: func(pr *httputil.ProxyRequest) {
			pr.SetURL(target)
			pr.SetXForwarded()
			rest := strings.TrimPrefix(pr.Out.URL.Path, "/static")
			if rest == "" {
				rest = "/"
			}
			pr.Out.URL.Path = "/resource" + rest
			pr.Out.URL.RawPath = ""
		},
	}
	r.Handle("/static", rp)
	r.Handle("/static/*", rp)
	return nil
}

func mountWeb(r chi.Router, dir string) {
	info, err := os.Stat(dir)
	if err != nil || !info.IsDir() {
		return
	}

	files := http.FileServer(http.Dir(dir))
	r.NotFound(func(w http.ResponseWriter, req *http.Request) {
		if req.URL.Path == "/api" || strings.HasPrefix(req.URL.Path, "/api/") {
			http.NotFound(w, req)
			return
		}

		rel := strings.TrimPrefix(path.Clean("/"+req.URL.Path), "/")
		full := filepath.Join(dir, filepath.FromSlash(rel))
		if fi, statErr := os.Stat(full); statErr == nil && !fi.IsDir() {
			files.ServeHTTP(w, req)
			return
		}
		http.ServeFile(w, req, filepath.Join(dir, "index.html"))
	})
}

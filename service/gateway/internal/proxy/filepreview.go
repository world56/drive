package proxy

import (
	"bytes"
	"encoding/base64"
	"io"
	"mime"
	"net/http"
	"net/http/httputil"
	"net/url"
	"regexp"
	"strconv"
	"strings"
	"time"

	"gateway/internal/middleware"
)

const previewPrefix = "/api/preview"

// 存储对象名是雪花 ID 加后缀，例如 123.docx
var previewObjectNameRe = regexp.MustCompile(`^[0-9]+\.[A-Za-z0-9]+$`)

// 把 /api/preview/{objectName} 转到 kkFileView 的 /onlinePreview，其余路径原样转发
func NewFilePreview(previewRaw, fileRaw string, tr http.RoundTripper) (http.Handler, error) {
	target, err := url.Parse(previewRaw)
	if err != nil {
		return nil, err
	}
	fileBase, err := url.Parse(fileRaw)
	if err != nil {
		return nil, err
	}

	origin := strings.TrimRight(target.Scheme+"://"+target.Host, "/")
	p := &filePreview{target: target, fileBase: fileBase, origin: origin}

	rp := &httputil.ReverseProxy{
		Transport:      &statTransport{base: tr, addr: target.Host},
		FlushInterval:  100 * time.Millisecond,
		Rewrite:        p.rewrite,
		ModifyResponse: p.modify,
		ErrorHandler: func(w http.ResponseWriter, r *http.Request, err error) {
			if u := middleware.UpstreamFrom(r.Context()); u != nil {
				u.Addr = target.Host
				u.Status = http.StatusServiceUnavailable
			}
			writeJSON(w, http.StatusServiceUnavailable, err.Error())
		},
	}
	return rp, nil
}

type filePreview struct {
	target   *url.URL
	fileBase *url.URL
	origin   string
}

func (p *filePreview) rewrite(pr *httputil.ProxyRequest) {
	pr.SetURL(p.target)
	pr.SetXForwarded()
	pr.Out.Header.Set("Accept-Encoding", "identity")

	if name, ok := previewObjectName(pr.In.URL.Path); ok {
		fileURL := previewFileURL(p.fileBase, name)
		encoded := base64.StdEncoding.EncodeToString([]byte(fileURL))
		pr.Out.URL.Path = "/onlinePreview"
		pr.Out.URL.RawPath = ""
		pr.Out.URL.RawQuery = "url=" + url.QueryEscape(encoded)
		return
	}

	rest := strings.TrimPrefix(pr.In.URL.Path, previewPrefix)
	if rest == "" {
		rest = "/"
	}
	pr.Out.URL.Path = rest
	pr.Out.URL.RawPath = ""
	pr.Out.URL.RawQuery = pr.In.URL.RawQuery
}

func (p *filePreview) modify(resp *http.Response) error {
	if loc := resp.Header.Get("Location"); loc != "" {
		resp.Header.Set("Location", strings.ReplaceAll(loc, p.origin, previewPrefix))
	}

	mt, _, _ := mime.ParseMediaType(resp.Header.Get("Content-Type"))
	if resp.Body == nil || !rewritable(mt) {
		return nil
	}

	raw, err := io.ReadAll(resp.Body)
	_ = resp.Body.Close()
	if err != nil {
		return err
	}

	raw = bytes.ReplaceAll(raw, []byte(p.origin), []byte(previewPrefix))
	resp.Body = io.NopCloser(bytes.NewReader(raw))
	resp.ContentLength = int64(len(raw))
	resp.Header.Set("Content-Length", strconv.Itoa(len(raw)))
	resp.Header.Del("Content-Encoding")
	return nil
}

func previewObjectName(path string) (string, bool) {
	rest := strings.TrimPrefix(path, previewPrefix)
	rest = strings.Trim(rest, "/")
	if rest == "" || strings.Contains(rest, "/") || !previewObjectNameRe.MatchString(rest) {
		return "", false
	}
	return rest, true
}

func previewFileURL(base *url.URL, objectName string) string {
	return base.JoinPath(objectName).String()
}

func rewritable(mt string) bool {
	switch mt {
	case "text/html", "text/css", "text/javascript", "application/javascript", "application/json", "text/plain":
		return true
	default:
		return strings.HasPrefix(mt, "text/")
	}
}

type statTransport struct {
	base http.RoundTripper
	addr string
}

func (t *statTransport) RoundTrip(req *http.Request) (*http.Response, error) {
	start := time.Now()
	resp, err := t.base.RoundTrip(req)
	if u := middleware.UpstreamFrom(req.Context()); u != nil {
		u.Addr = t.addr
		u.Time = time.Since(start)
		if resp != nil {
			u.Status = resp.StatusCode
		}
	}
	return resp, err
}

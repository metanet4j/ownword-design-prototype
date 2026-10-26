#!/usr/bin/env python3
"""4315 原型预览：静态文件 + 禁止缓存。

构建会重写 index.html 的 SRI 与 vendor/runtime.js；浏览器若复用旧的 HTML 或旧的
runtime.js，两者校验值不一致，脚本被拦下后页面会一直停在 Loading。这里统一加
no-store，保证刷新即取当前构建。
"""
import functools
import http.server
import sys


class NoStoreHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, max-age=0")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        super().end_headers()

    def log_message(self, fmt, *args):
        sys.stderr.write("%s - - [%s] %s\n" % (self.address_string(), self.log_date_time_string(), fmt % args))


def main():
    handler = functools.partial(NoStoreHandler, directory=".")
    with http.server.ThreadingHTTPServer(("127.0.0.1", 4315), handler) as server:
        print("Ownword 原型预览：http://127.0.0.1:4315/（no-store）", flush=True)
        server.serve_forever()


if __name__ == "__main__":
    main()

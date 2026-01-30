#!/usr/bin/env python3
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.parse import urlparse, parse_qs
import os

HERE = os.path.dirname(os.path.abspath(__file__))
BASE_DIR = os.path.join(HERE, "public")
FLAG_PATH = os.path.join(HERE, "flag.txt")

class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        u = urlparse(self.path)
        if u.path == "/":
            self.send_response(200)
            self.send_header("Content-Type","text/html; charset=utf-8")
            self.end_headers()
            self.wfile.write(b"<h1>Josh's Download Center</h1><p>Try /download?file=readme.txt</p>")
            return

        if u.path == "/download":
            # INTENTIONALLY VULNERABLE: path traversal
            qs = parse_qs(u.query)
            filename = qs.get("file", ["readme.txt"])[0]
            target = os.path.join(BASE_DIR, filename)  # no sanitization
            if not os.path.exists(target):
                self.send_error(404, "Not found")
                return
            try:
                with open(target, "rb") as f:
                    data = f.read()
                self.send_response(200)
                self.send_header("Content-Type","application/octet-stream")
                self.end_headers()
                self.wfile.write(data)
            except Exception as e:
                self.send_error(500, str(e))
            return

        self.send_error(404, "Not found")

def main():
    server = HTTPServer(("0.0.0.0", 8080), Handler)
    print("Serving on http://127.0.0.1:8080")
    server.serve_forever()

if __name__ == "__main__":
    main()
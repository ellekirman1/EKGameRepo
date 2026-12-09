"""Run Guessit locally with persistent SQLite high scores: python3 server.py."""
import argparse
import json
import sqlite3
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent
PUBLIC_FILES = {"index.html", "guessit.html", "settings.html", "styles.css",
                "app.js", "questions.js", "snake.js", "cloud-scores.js", "cloud-scores.mjs"}


def make_server(port=8000, database=None):
    database = Path(database) if database else ROOT / "data" / "scores.sqlite3"
    database.parent.mkdir(parents=True, exist_ok=True)
    with sqlite3.connect(database) as connection:
        connection.execute("""CREATE TABLE IF NOT EXISTS high_scores (
            username TEXT PRIMARY KEY,
            score INTEGER NOT NULL CHECK(score >= 0)
        )""")

    class Handler(SimpleHTTPRequestHandler):
        def __init__(self, *args, **kwargs):
            super().__init__(*args, directory=str(ROOT), **kwargs)

        def send_head(self):
            path = urlsplit(self.path).path
            if path == "/":
                self.path = "/index.html"
            elif path.removeprefix("/") not in PUBLIC_FILES:
                self.send_error(404)
                return None
            return super().send_head()

        def respond(self, status, payload):
            body = json.dumps(payload).encode()
            self.send_response(status)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Cache-Control", "no-store")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)

        def do_POST(self):
            if urlsplit(self.path).path != "/api/highscore":
                self.respond(404, {"error": "Not found"})
                return
            try:
                length = int(self.headers.get("Content-Length", "0"))
                if not 0 < length <= 4096:
                    raise ValueError()
                if self.headers.get_content_type() != "application/json":
                    raise ValueError()
                payload = json.loads(self.rfile.read(length))
                if not isinstance(payload, dict):
                    raise ValueError()
                username, score = payload.get("username"), payload.get("score")
                if not isinstance(username, str) or not 1 <= len(username.strip()) <= 100:
                    raise ValueError()
                if type(score) is not int or not 0 <= score <= 9007199254740991:
                    raise ValueError()
                username = username.strip()
            except (ValueError, UnicodeDecodeError):
                self.respond(400, {"error": "Provide a username (1–100 characters) and a nonnegative integer score."})
                return
            try:
                with sqlite3.connect(database, timeout=10) as connection:
                    connection.execute("""INSERT INTO high_scores(username, score) VALUES (?, ?)
                        ON CONFLICT(username) DO UPDATE SET score = MAX(high_scores.score, excluded.score)
                        """, (username, score))
                    best = connection.execute("SELECT score FROM high_scores WHERE username = ?",
                                              (username,)).fetchone()[0]
                self.respond(200, {"score": best})
            except sqlite3.Error:
                self.respond(503, {"error": "Could not save the high score. Try again."})

    return ThreadingHTTPServer(("127.0.0.1", port), Handler)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8000)
    args = parser.parse_args()
    server = make_server(args.port)
    print(f"Guessit: http://localhost:{server.server_port}", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()

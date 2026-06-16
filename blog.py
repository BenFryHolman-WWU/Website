#!/usr/bin/env python3
import http.server
import json
import signal
import sys
import threading
import time
import webbrowser
from datetime import date
from pathlib import Path
from urllib.parse import parse_qs

POSTS_FILE = Path(__file__).parent / "public" / "posts.json"

def load_posts():
    if POSTS_FILE.exists():
        return json.loads(POSTS_FILE.read_text())
    return []

def render_page(posts):
    today = date.today().isoformat()
    recent = "".join(
        f'<li>{p["title"]} <span class="dim">— {p["date"]}</span></li>'
        for p in posts[:5]
    )
    recent_section = f'<ul class="recent">{recent}</ul>' if recent else '<p class="dim">No posts yet.</p>'
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Blog Writer</title>
<style>
  *, *::before, *::after {{ box-sizing: border-box; margin: 0; padding: 0; }}
  body {{
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    background: #0f1117; color: #e2e8f0;
    display: flex; justify-content: center; padding: 48px 16px;
  }}
  .wrap {{ width: 100%; max-width: 780px; }}
  h1 {{ font-size: 1.4rem; font-weight: 600; color: #f8fafc; margin-bottom: 32px; }}
  h2 {{ font-size: 0.75rem; font-weight: 600; color: #64748b;
        text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 10px; }}
  .field {{ margin-bottom: 20px; }}
  label {{ display: block; font-size: 0.78rem; font-weight: 500; color: #94a3b8;
           text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 6px; }}
  input, textarea {{
    width: 100%; background: #1a1f2e; border: 1px solid #2a3040;
    border-radius: 8px; color: #e2e8f0; font-size: 0.95rem;
    padding: 10px 14px; outline: none; font-family: inherit;
    transition: border-color 0.15s;
  }}
  input:focus, textarea:focus {{ border-color: #6366f1; }}
  textarea {{ resize: vertical; line-height: 1.65; }}
  #body {{ min-height: 300px; }}
  .row {{ display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }}
  .hint {{ font-size: 0.73rem; color: #4b5568; margin-top: 5px; }}
  button {{
    background: #6366f1; color: #fff; border: none; border-radius: 8px;
    padding: 11px 28px; font-size: 0.93rem; font-weight: 600;
    cursor: pointer; transition: background 0.15s;
  }}
  button:hover {{ background: #4f46e5; }}
  button:disabled {{ background: #374151; color: #6b7280; cursor: default; }}
  .banner {{
    padding: 12px 16px; border-radius: 8px; margin-bottom: 24px;
    font-size: 0.88rem; display: none;
  }}
  .banner.show {{ display: block; }}
  .banner.success {{ background: #14532d; color: #86efac; border: 1px solid #16a34a; }}
  .banner.error   {{ background: #450a0a; color: #fca5a5; border: 1px solid #dc2626; }}
  .divider {{ border: none; border-top: 1px solid #1e2330; margin: 40px 0; }}
  .recent {{ list-style: none; }}
  .recent li {{ font-size: 0.88rem; padding: 5px 0; border-bottom: 1px solid #1a1f2e; }}
  .dim {{ color: #4b5568; }}
</style>
</head>
<body>
<div class="wrap">
  <h1>Blog Writer</h1>

  <div class="banner" id="banner"></div>

  <form id="form">
    <div class="field">
      <label for="title">Title</label>
      <input id="title" name="title" type="text" required autofocus
             placeholder="What is this post about?">
    </div>
    <div class="row">
      <div class="field">
        <label for="date">Date</label>
        <input id="date" name="date" type="date" value="{today}" required>
      </div>
      <div class="field">
        <label for="readTime">Read time</label>
        <input id="readTime" name="readTime" type="text" placeholder="2 min read">
      </div>
    </div>
    <div class="field">
      <label for="tags">Tags</label>
      <input id="tags" name="tags" type="text" placeholder="Personal, Projects, Python">
      <p class="hint">Comma-separated</p>
    </div>
    <div class="field">
      <label for="excerpt">Excerpt</label>
      <textarea id="excerpt" name="excerpt" rows="2" required
                placeholder="One or two sentences shown in the blog listing."></textarea>
    </div>
    <div class="field">
      <label for="body">Body</label>
      <textarea id="body" name="body" required
                placeholder="Write your post here. Separate paragraphs with a blank line."></textarea>
    </div>
    <button type="submit" id="btn">Save &amp; Download posts.json</button>
  </form>

  <hr class="divider">
  <h2>{len(posts)} post{"s" if len(posts) != 1 else ""} — most recent</h2>
  {recent_section}
</div>

<script>
  setInterval(() => fetch('/ping', {{method: 'POST'}}), 2000);

  document.getElementById('form').addEventListener('submit', async e => {{
    e.preventDefault();
    const btn = document.getElementById('btn');
    const banner = document.getElementById('banner');
    btn.disabled = true;
    btn.textContent = 'Saving…';
    banner.className = 'banner';

    try {{
      const resp = await fetch('/save', {{
        method: 'POST',
        body: new URLSearchParams(new FormData(e.target))
      }});
      const data = await resp.json();
      if (!resp.ok) {{
        throw new Error(data.error || 'Unknown error');
      }}
      const blob = new Blob([JSON.stringify(data, null, 2)], {{type: 'application/json'}});
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'posts.json'; a.click();
      URL.revokeObjectURL(url);
      banner.textContent = 'Done — posts.json downloaded. Upload it to Bluehost and you\'re live.';
      banner.className = 'banner success show';
      e.target.reset();
      document.getElementById('date').value = new Date().toISOString().slice(0, 10);
    }} catch (err) {{
      banner.textContent = err.message;
      banner.className = 'banner error show';
    }} finally {{
      btn.disabled = false;
      btn.textContent = 'Save & Download posts.json';
    }}
  }});
</script>
</body>
</html>"""


_heartbeat = [None]  # set to timestamp on first ping, then updated every 2s

def watchdog(server):
    while _heartbeat[0] is None:
        time.sleep(0.5)
    while True:
        time.sleep(1)
        if time.time() - _heartbeat[0] > 5:
            server.shutdown()
            return

class Handler(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        posts = load_posts()
        body = render_page(posts).encode()
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        if self.path == '/ping':
            _heartbeat[0] = time.time()
            self._json(200, {"ok": True})
            return
        length = int(self.headers.get("Content-Length", 0))
        raw = self.rfile.read(length).decode()
        params = parse_qs(raw, keep_blank_values=True)

        def field(key):
            return params.get(key, [""])[0].strip().replace('\r\n', '\n').replace('\r', '\n')

        title     = field("title")
        dt        = field("date")
        read_time = field("readTime")
        excerpt   = field("excerpt")
        tags_raw  = field("tags")
        body      = field("body")

        if not all([title, dt, excerpt, body]):
            self._json(400, {"error": "Title, date, excerpt, and body are all required."})
            return

        post = {"title": title, "date": dt, "excerpt": excerpt, "body": body}
        if read_time:
            post["readTime"] = read_time
        if tags_raw:
            post["tags"] = [t.strip() for t in tags_raw.split(',') if t.strip()]

        posts = load_posts()
        posts.insert(0, post)
        POSTS_FILE.write_text(json.dumps(posts, indent=2) + "\n")

        self._json(200, posts)

    def _json(self, status, data):
        body = json.dumps(data).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *args):
        pass


class Server(http.server.HTTPServer):
    allow_reuse_address = True


if __name__ == "__main__":
    port = 8765
    print(f"Blog Writer running at http://localhost:{port}  (Ctrl+C to stop)")
    webbrowser.open(f"http://localhost:{port}")
    with Server(("localhost", port), Handler) as server:
        signal.signal(signal.SIGTERM, lambda *_: sys.exit(0))
        threading.Thread(target=watchdog, args=(server,), daemon=True).start()
        server.serve_forever()

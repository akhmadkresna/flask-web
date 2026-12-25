"""Brick Theater — a kid-friendly web app of brick-style 3D animated episodes.

Watch an episode, film your reaction with the webcam, and keep the reaction videos.

Run:   python app.py            -> http://localhost:5050
LAN:   HOST=0.0.0.0 HTTPS=1 python app.py   (tablets need HTTPS to allow the camera; see README)
"""
import gzip
import json
import os
import re
import shutil
import subprocess
import time
import uuid
from pathlib import Path

from flask import Flask, abort, jsonify, render_template, request, send_from_directory

from episodes import BY_SLUG, EPISODES

BASE = Path(__file__).parent
REACTIONS_DIR = Path(os.environ.get("REACTIONS_DIR", BASE / "reactions")).resolve()
REACTIONS_DIR.mkdir(parents=True, exist_ok=True)

ID_RE = re.compile(r"^[0-9a-f]{32}$")
# Recorded in the browser: Chrome/Firefox/Edge give WebM, Safari gives MP4.
MIME_EXT = {"video/webm": ".webm", "video/mp4": ".mp4"}

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 400 * 1024 * 1024  # a few minutes of 720p is well under this


@app.after_request
def no_cache_for_api(resp):
    if request.path.startswith("/api/"):
        resp.headers["Cache-Control"] = "no-store"
    return resp


# gzip the text assets (the 3D library alone is 675 KB): much quicker over Wi-Fi to a phone
_GZ = {}
_GZ_TYPES = ("text/html", "text/css", "text/javascript", "application/javascript", "application/json")


@app.after_request
def gzip_text(resp):
    try:
        if (resp.status_code != 200 or "gzip" not in request.headers.get("Accept-Encoding", "")
                or "Content-Encoding" in resp.headers or request.headers.get("Range")
                or not resp.mimetype.startswith(_GZ_TYPES) or request.path.startswith("/api/")):
            return resp
        resp.direct_passthrough = False
        data = resp.get_data()
        if len(data) < 1024:
            return resp
        key = (request.path, resp.headers.get("ETag") or len(data))
        gz = _GZ.get(key)
        if gz is None:
            gz = _GZ[key] = gzip.compress(data, 6)
        resp.set_data(gz)
        resp.headers["Content-Encoding"] = "gzip"
        resp.headers["Content-Length"] = str(len(gz))
        resp.headers.add("Vary", "Accept-Encoding")
    except Exception:  # never break a page over compression
        pass
    return resp


# ---------- pages ----------
def _remux(path):
    """Best effort: browsers write WebM without a duration, which breaks seeking in some players.
    If ffmpeg is installed, rewrite the container (no re-encoding, takes ~a second)."""
    ff = shutil.which("ffmpeg")
    if not ff or path.suffix != ".webm":
        return
    tmp = path.with_suffix(".fix.webm")
    try:
        subprocess.run([ff, "-v", "error", "-y", "-i", str(path), "-c", "copy", str(tmp)], check=True, timeout=120)
        if tmp.stat().st_size > 0:
            tmp.replace(path)
    except (subprocess.SubprocessError, OSError):
        pass
    finally:
        tmp.unlink(missing_ok=True)


@app.get("/")
def index():
    return render_template("index.html", episodes=EPISODES)


@app.get("/watch/<slug>")
def watch(slug):
    ep = BY_SLUG.get(slug) or abort(404)
    nxt = next((e for e in EPISODES if e["number"] == ep["number"] + 1), None)
    return render_template("watch.html", ep=ep, next_ep=nxt)


@app.get("/reactions")
def reactions_page():
    return render_template("reactions.html")


# ---------- reaction API ----------
def _load(meta_path):
    try:
        return json.loads(meta_path.read_text())
    except (OSError, ValueError):
        return None


@app.get("/api/reactions")
def api_list():
    items = [m for p in REACTIONS_DIR.glob("*.json") if (m := _load(p)) and (REACTIONS_DIR / m["file"]).is_file()]
    items.sort(key=lambda m: m["created"], reverse=True)
    for m in items:
        m["url"] = f"/reaction-files/{m['file']}"
    return jsonify(items)


@app.post("/api/reactions")
def api_save():
    f = request.files.get("video")
    if not f:
        abort(400, "No video")
    mime = (f.mimetype or "").split(";")[0].strip().lower()
    ext = MIME_EXT.get(mime)
    if not ext:
        return jsonify(error="Jenis video tidak didukung"), 415
    slug = request.form.get("episode", "")
    ep = BY_SLUG.get(slug)
    if not ep:
        return jsonify(error="Episode tidak dikenal"), 400
    name = re.sub(r"\s+", " ", request.form.get("name", "")).strip()[:40]
    rid = uuid.uuid4().hex
    f.save(REACTIONS_DIR / f"{rid}{ext}")
    _remux(REACTIONS_DIR / f"{rid}{ext}")
    meta = {
        "id": rid, "file": f"{rid}{ext}", "episode": slug, "episode_title": ep["title"],
        "name": name, "created": int(time.time()), "size": (REACTIONS_DIR / f"{rid}{ext}").stat().st_size,
    }
    (REACTIONS_DIR / f"{rid}.json").write_text(json.dumps(meta))
    return jsonify(meta | {"url": f"/reaction-files/{meta['file']}"}), 201


@app.delete("/api/reactions/<rid>")
def api_delete(rid):
    if not ID_RE.match(rid):
        abort(404)
    meta = _load(REACTIONS_DIR / f"{rid}.json") or abort(404)
    (REACTIONS_DIR / meta["file"]).unlink(missing_ok=True)
    (REACTIONS_DIR / f"{rid}.json").unlink(missing_ok=True)
    return jsonify(ok=True)


@app.get("/reaction-files/<path:name>")
def reaction_file(name):
    if not re.match(r"^[0-9a-f]{32}\.(webm|mp4)$", name):
        abort(404)
    # conditional=True -> HTTP Range support so videos can be scrubbed
    return send_from_directory(REACTIONS_DIR, name, conditional=True)


def _lan_ip():
    import socket
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as sk:
            sk.connect(("10.255.255.255", 1))  # no packets are sent; picks the outgoing interface
            return sk.getsockname()[0]
    except OSError:
        return "localhost"


if __name__ == "__main__":
    host, port = os.environ.get("HOST", "127.0.0.1"), int(os.environ.get("PORT", 5050))
    ssl = None
    if os.environ.get("HTTPS"):
        try:
            import cryptography  # noqa: F401
            ssl = "adhoc"
        except ImportError:
            raise SystemExit("HTTPS=1 needs:  pip install cryptography")
    scheme = "https" if ssl else "http"
    shown = _lan_ip() if host == "0.0.0.0" else ("localhost" if host == "127.0.0.1" else host)
    print(f"\n  Brick Theater: {scheme}://{shown}:{port}\n"
          f"  Reactions are saved in: {REACTIONS_DIR}\n")
    app.run(host=host, port=port, threaded=True, ssl_context=ssl)

#!/usr/bin/env python3
"""
ROLDA RPG2D — Servidor Local de Desarrollo + API de Guardado para Rolda Dev Studio
Uso: python3 dev_server.py [puerto]   (por defecto: 8000)

- Juego (Frontend Jugador):  http://localhost:8000/
- Rolda Dev Studio (Solo Dev): http://localhost:8000/studio/

Guarda directamente en data/worlds.json y data/npcs.json para que cualquier
mundo, vía, edificio o NPC editado sea jugable de inmediato.
"""

import http.server
import json
import os
import socketserver
import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent
DATA_DIR = ROOT_DIR / "data"
DATA_DIR.mkdir(exist_ok=True)

ALLOWED_ENDPOINTS = {
    "/api/data/worlds": DATA_DIR / "worlds.json",
    "/api/data/npcs": DATA_DIR / "npcs.json",
    "/api/data/credits": DATA_DIR / "credits.json",
}


class RoldaDevHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT_DIR), **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(204)
        self.end_headers()

    def _send_json(self, code, payload):
        body = json.dumps(payload, ensure_ascii=False, indent=2).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        path = self.path.split("?")[0]
        if path == "/api/health":
            return self._send_json(200, {"ok": True, "studio": "Rolda Dev Studio", "writable": True})

        if path in ALLOWED_ENDPOINTS:
            file_path = ALLOWED_ENDPOINTS[path]
            if not file_path.exists():
                return self._send_json(404, {"error": "Archivo aún no inicializado", "path": str(file_path.name)})
            try:
                data = json.loads(file_path.read_text(encoding="utf-8"))
                return self._send_json(200, data)
            except Exception as exc:
                return self._send_json(500, {"error": str(exc)})

        return super().do_GET()

    def do_POST(self):
        path = self.path.split("?")[0]
        if path not in ALLOWED_ENDPOINTS:
            return self._send_json(404, {"error": "Endpoint no válido"})

        try:
            length = int(self.headers.get("Content-Length", "0"))
            raw = self.rfile.read(length)
            parsed = json.loads(raw.decode("utf-8"))
            target = ALLOWED_ENDPOINTS[path]
            target.write_text(json.dumps(parsed, ensure_ascii=False, indent=2), encoding="utf-8")
            return self._send_json(200, {"ok": True, "saved": target.name, "bytes": target.stat().st_size})
        except Exception as exc:
            return self._send_json(400, {"ok": False, "error": str(exc)})


class ReusableTCPServer(socketserver.TCPServer):
    allow_reuse_address = True


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    with ReusableTCPServer(("0.0.0.0", port), RoldaDevHandler) as httpd:
        print(f"🎮 Juego Rolda RPG2D:     http://localhost:{port}/")
        print(f"🛠️  Rolda Dev Studio:     http://localhost:{port}/studio/")
        print("Presiona Ctrl+C para detener.")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nServidor detenido.")


if __name__ == "__main__":
    main()

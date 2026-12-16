#!/usr/bin/env python3
"""
ROLDA RPG2D (BETA) — Constructor Local de Instaladores (PC Linux .deb, PC Portable Win/Linux y paquete iOS PWA)
- Empaqueta EXCLUSIVAMENTE el juego (NUNCA incluye `studio/`, `dev_server.py` ni `docs/`).
- Inyecta `<meta name="rolda-target" content="pc|ios|android" />` para adaptar la cámara/zoom:
    * PC: misma vista amplia de escritorio que en desarrollo.
    * Android / iOS: mayor zoom y vista cercana optimizada para pantallas móviles.
"""

from __future__ import annotations

import os
import re
import shutil
import stat
import subprocess
import tempfile
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DIST_DIR = ROOT / "dist" / "installers"

INCLUDE_FILES = ["index.html", "styles.css", "manifest.json", "sw.js"]
INCLUDE_DIRS = ["src", "assets"]
INCLUDE_DATA = ["worlds.json", "npcs.json", "credits.json"]

VERSION = "1.1.0-beta.0"


def build_game_bundle(out_dir: Path, target: str) -> None:
    if out_dir.exists():
        shutil.rmtree(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    for fn in INCLUDE_FILES:
        src = ROOT / fn
        if src.exists():
            shutil.copy2(src, out_dir / fn)

    for dn in INCLUDE_DIRS:
        src = ROOT / dn
        if src.exists():
            shutil.copytree(
                src,
                out_dir / dn,
                ignore=shutil.ignore_patterns(".DS_Store", "__pycache__", "*.pyc"),
            )

    data_out = out_dir / "data"
    data_out.mkdir(parents=True, exist_ok=True)
    for df in INCLUDE_DATA:
        src = ROOT / "data" / df
        if src.exists():
            shutil.copy2(src, data_out / df)

    assert not (out_dir / "studio").exists(), "ERROR: studio/ no debe incluirse en el instalador."

    # Inyectar meta rolda-target
    idx = out_dir / "index.html"
    html = idx.read_text(encoding="utf-8")
    meta_tag = f'    <meta name="rolda-target" content="{target}" />\n'
    if 'name="rolda-target"' in html:
        html = re.sub(r'<meta\s+name="rolda-target"[^>]*>\s*', meta_tag, html, flags=re.I)
    else:
        html = html.replace("</head>", f"{meta_tag}  </head>", 1)
    idx.write_text(html, encoding="utf-8")


LAUNCHER_PY = r'''#!/usr/bin/env python3
"""Lanzador Offline de Escritorio para Rolda — Crónicas de Resiliencia (PC)."""
import functools
import http.server
import os
import shutil
import socket
import socketserver
import subprocess
import sys
import threading
import time
import webbrowser
from pathlib import Path

APP_DIR = Path(__file__).resolve().parent / "www"
PREFERRED_PORT = 18450


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()


class ReusableTCPServer(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True


def find_port() -> int:
    for p in (PREFERRED_PORT, 18451, 18452, 0):
        try:
            with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
                s.bind(("127.0.0.1", p))
                return s.getsockname()[1]
        except OSError:
            continue
    return 0


def find_app_browser():
    candidates = [
        "chromium",
        "chromium-browser",
        "google-chrome",
        "google-chrome-stable",
        "microsoft-edge",
        "brave-browser",
    ]
    if sys.platform == "win32":
        win_paths = [
            os.path.expandvars(r"%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"),
            os.path.expandvars(r"%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"),
            os.path.expandvars(r"%ProgramFiles%\Google\Chrome\Application\chrome.exe"),
            os.path.expandvars(r"%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"),
            os.path.expandvars(r"%LocalAppData%\Google\Chrome\Application\chrome.exe"),
        ]
        for wp in win_paths:
            if os.path.isfile(wp):
                return wp
    for c in candidates:
        found = shutil.which(c)
        if found:
            return found
    return None


def main():
    import datetime, json as _json
    expires_ts = datetime.datetime(2027, 1, 15, 23, 59, 59, tzinfo=datetime.timezone.utc).timestamp()
    wm_path = Path.home() / ".rolda_demo_clock_v110.json"
    eff_now = time.time()
    try:
        if wm_path.exists():
            prev = float(_json.loads(wm_path.read_text(encoding="utf-8")).get("lastSeen", 0))
            if prev > eff_now:
                eff_now = prev
        wm_path.write_text(_json.dumps({"lastSeen": eff_now}), encoding="utf-8")
    except Exception:
        pass
    if eff_now >= expires_ts:
        msg = (
            "Rolda RPG v1.1.0-BETA — Demo Beta Expirada (30 días).\n"
            "Por favor descarga la actualización oficial en:\n"
            "https://github.com/iloveroldacol/rolda_rpg/releases"
        )
        print(msg, file=sys.stderr)
        webbrowser.open("https://github.com/iloveroldacol/rolda_rpg/releases")
        sys.exit(0)

    if not APP_DIR.exists():
        print(f"Error: no se encontró {APP_DIR}", file=sys.stderr)
        sys.exit(1)

    port = find_port()
    handler = functools.partial(QuietHandler, directory=str(APP_DIR))
    server = ReusableTCPServer(("127.0.0.1", port), handler)
    actual_port = server.server_address[1]
    url = f"http://127.0.0.1:{actual_port}/index.html"

    t = threading.Thread(target=server.serve_forever, daemon=True)
    t.start()

    browser = find_app_browser()
    if browser:
        profile_dir = Path.home() / ".rolda_rpg_pc_profile"
        profile_dir.mkdir(parents=True, exist_ok=True)
        cmd = [
            browser,
            f"--app={url}",
            "--window-size=1366,820",
            f"--user-data-dir={profile_dir}",
            "--no-first-run",
            "--no-default-browser-check",
        ]
        proc = subprocess.Popen(cmd)
        try:
            proc.wait()
        except KeyboardInterrupt:
            proc.terminate()
    else:
        print(f"🎮 Rolda RPG abierto en: {url}")
        webbrowser.open(url)
        try:
            while True:
                time.sleep(1)
        except KeyboardInterrupt:
            pass

    server.shutdown()


if __name__ == "__main__":
    main()
'''

WIN_PLAY_BAT = r'''@echo off
title Rolda - Cronicas de Resiliencia (PC)
cd /d "%~dp0"
where python >nul 2>nul
if %errorlevel%==0 (
  python "%~dp0rolda_launcher.py"
  exit /b
)
where py >nul 2>nul
if %errorlevel%==0 (
  py -3 "%~dp0rolda_launcher.py"
  exit /b
)
echo.
echo [!] Se requiere Python 3 para iniciar el servidor local offline de Rolda RPG.
echo     Tambien puedes usar el instalador nativo RoldaRPG-Beta-Setup-Windows.exe desde GitHub Releases.
pause
'''

WIN_INSTALL_BAT = r'''@echo off
title Instalador Rolda RPG Beta (PC Windows)
set "DEST=%LocalAppData%\RoldaRPGBeta"
echo Instalando Rolda - Cronicas de Resiliencia en "%DEST%"...
if exist "%DEST%" rmdir /s /q "%DEST%"
mkdir "%DEST%"
xcopy "%~dp0*" "%DEST%\" /E /I /Y /Q >nul
powershell -NoProfile -Command "$ws = New-Object -ComObject WScript.Shell; $s = $ws.CreateShortcut([Environment]::GetFolderPath('Desktop') + '\Rolda RPG Beta.lnk'); $s.TargetPath = '%DEST%\Jugar_Rolda_Windows.bat'; $s.WorkingDirectory = '%DEST%'; $s.Save()"
echo.
echo [OK] Rolda RPG Beta instalado con acceso directo en el Escritorio.
echo      Haz doble clic en "Rolda RPG Beta" en tu Escritorio para jugar.
pause
'''

LINUX_PLAY_SH = r'''#!/usr/bin/env bash
set -e
DIR="$(cd "$(dirname "$0")" && pwd)"
exec python3 "$DIR/rolda_launcher.py"
'''

LINUX_INSTALL_SH = r'''#!/usr/bin/env bash
set -e
DIR="$(cd "$(dirname "$0")" && pwd)"
DEST="$HOME/.local/share/rolda-rpg-beta"
BIN_DIR="$HOME/.local/bin"
APP_DIR="$HOME/.local/share/applications"

mkdir -p "$DEST" "$BIN_DIR" "$APP_DIR"
rm -rf "$DEST/www"
cp -r "$DIR/www" "$DEST/www"
cp "$DIR/rolda_launcher.py" "$DEST/rolda_launcher.py"
chmod +x "$DEST/rolda_launcher.py"

cat > "$BIN_DIR/rolda-rpg" <<EOF
#!/usr/bin/env bash
exec python3 "$DEST/rolda_launcher.py"
EOF
chmod +x "$BIN_DIR/rolda-rpg"

cat > "$APP_DIR/rolda-rpg-beta.desktop" <<EOF
[Desktop Entry]
Type=Application
Name=Rolda RPG Beta
Comment=Rolda — Crónicas de Resiliencia (Juego 2D Offline)
Exec=$BIN_DIR/rolda-rpg
Icon=$DEST/www/assets/icons/icon-512.png
Terminal=false
Categories=Game;AdventureGame;
EOF

echo "✅ Rolda RPG Beta instalado para tu usuario."
echo "   Puedes abrirlo desde el menú de Aplicaciones o ejecutando: rolda-rpg"
'''


def build_deb(pc_www: Path, out_deb: Path) -> None:
    with tempfile.TemporaryDirectory() as td:
        pkg = Path(td) / "pkg"
        debian_dir = pkg / "DEBIAN"
        opt_dir = pkg / "opt" / "rolda-rpg-beta"
        bin_dir = pkg / "usr" / "bin"
        apps_dir = pkg / "usr" / "share" / "applications"
        icons_dir = pkg / "usr" / "share" / "icons" / "hicolor" / "512x512" / "apps"

        for d in (pkg, debian_dir, opt_dir, bin_dir, apps_dir, icons_dir):
            d.mkdir(parents=True, exist_ok=True)
            d.chmod(0o755)

        shutil.copytree(pc_www, opt_dir / "www")
        launcher = opt_dir / "rolda_launcher.py"
        launcher.write_text(LAUNCHER_PY, encoding="utf-8")
        launcher.chmod(0o755)

        bin_wrapper = bin_dir / "rolda-rpg"
        bin_wrapper.write_text(
            "#!/usr/bin/env bash\nexec python3 /opt/rolda-rpg-beta/rolda_launcher.py \"$@\"\n",
            encoding="utf-8",
        )
        bin_wrapper.chmod(0o755)

        icon_src = pc_www / "assets" / "icons" / "icon-512.png"
        if icon_src.exists():
            shutil.copy2(icon_src, icons_dir / "rolda-rpg-beta.png")

        desktop = apps_dir / "rolda-rpg-beta.desktop"
        desktop.write_text(
            "[Desktop Entry]\n"
            "Type=Application\n"
            "Name=Rolda RPG Beta\n"
            "Comment=Rolda — Crónicas de Resiliencia (Juego 2D Offline para PC)\n"
            "Exec=/usr/bin/rolda-rpg\n"
            "Icon=rolda-rpg-beta\n"
            "Terminal=false\n"
            "Categories=Game;AdventureGame;\n",
            encoding="utf-8",
        )

        control = debian_dir / "control"
        control.write_text(
            f"Package: rolda-rpg-beta\n"
            f"Version: {VERSION}\n"
            f"Section: games\n"
            f"Priority: optional\n"
            f"Architecture: all\n"
            f"Depends: python3\n"
            f"Maintainer: Fabian Andreison Espana Velez <iloverolda@iloverolda.org>\n"
            f"Description: Rolda - Cronicas de Resiliencia (BETA) - Juego 2D Offline para PC\n"
            f" Aventura comunitaria 2D ambientada en Roldanillo, Valle del Cauca.\n"
            f" Incluye unicamente el juego (sin Dev Studio) con vista amplia adaptada a PC.\n",
            encoding="utf-8",
        )

        subprocess.run(["dpkg-deb", "--build", "--root-owner-group", str(pkg), str(out_deb)], check=True)


def zip_dir(src_dir: Path, out_zip: Path) -> None:
    with zipfile.ZipFile(out_zip, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        for p in sorted(src_dir.rglob("*")):
            if p.is_file():
                zf.write(p, p.relative_to(src_dir))


def main() -> None:
    DIST_DIR.mkdir(parents=True, exist_ok=True)

    with tempfile.TemporaryDirectory() as td:
        tmp = Path(td)

        # 1. PC Portable & Linux .deb (target=pc)
        pc_stage = tmp / "pc_portable"
        pc_www = pc_stage / "www"
        build_game_bundle(pc_www, target="pc")

        (pc_stage / "rolda_launcher.py").write_text(LAUNCHER_PY, encoding="utf-8")
        (pc_stage / "rolda_launcher.py").chmod(0o755)
        (pc_stage / "Jugar_Rolda_Windows.bat").write_text(WIN_PLAY_BAT, encoding="utf-8")
        (pc_stage / "Instalar_Rolda_Windows.bat").write_text(WIN_INSTALL_BAT, encoding="utf-8")
        (pc_stage / "jugar_linux.sh").write_text(LINUX_PLAY_SH, encoding="utf-8")
        (pc_stage / "jugar_linux.sh").chmod(0o755)
        (pc_stage / "instalar_linux.sh").write_text(LINUX_INSTALL_SH, encoding="utf-8")
        (pc_stage / "instalar_linux.sh").chmod(0o755)

        pc_zip = DIST_DIR / "RoldaRPG-Beta-PC-Installer.zip"
        zip_dir(pc_stage, pc_zip)
        print(f"✅ PC Portable / Instalador Win+Linux generado: {pc_zip}")

        if shutil.which("dpkg-deb"):
            deb_path = DIST_DIR / f"rolda-rpg-beta_{VERSION}_all.deb"
            build_deb(pc_www, deb_path)
            print(f"✅ Instalador PC Linux (.deb) generado: {deb_path}")

        # 2. Paquete iOS PWA (target=ios — mismo bundle que despliega GitHub Pages)
        ios_stage = tmp / "ios_pwa"
        build_game_bundle(ios_stage, target="ios")
        (ios_stage / ".nojekyll").write_text("", encoding="utf-8")
        ios_zip = DIST_DIR / "RoldaRPG-Beta-iOS-GitHub-PWA.zip"
        zip_dir(ios_stage, ios_zip)
        print(f"✅ Paquete iOS PWA (GitHub Pages) generado: {ios_zip}")


if __name__ == "__main__":
    main()

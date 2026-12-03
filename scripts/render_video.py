#!/usr/bin/env python3
"""Render an Andara project (index.html + scene.js) into an MP4, frame by frame, with the voice-over muxed in.

Why frame by frame: the scene clock is ours (window.renderFrame(t)), so every frame is exact and the video is
smooth no matter how slow the machine is. Live recording would stutter on a heavy 3D scene.

Usage
  python render_video.py PROJECT/index.html OUT.mp4 --audio narasi.mp3
  python render_video.py PROJECT/index.html OUT.mp4 --audio narasi.mp3 --width 720 --height 1280   # vertical 9:16
  options: --fps 30  --duration SECONDS (default: CONFIG.duration read from the page, else audio length)

Long videos take minutes: run it in the background and poll the log (see references/build-and-render.md).
"""
import argparse, json, subprocess, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument("input"); ap.add_argument("output")
ap.add_argument("--audio", default=None)
ap.add_argument("--fps", type=int, default=30)
ap.add_argument("--width", type=int, default=1280)
ap.add_argument("--height", type=int, default=720)
ap.add_argument("--duration", type=float, default=0, help="0 = use SCENE.duration from scene.js")
ap.add_argument("--quality", type=int, default=92, help="jpeg quality of captured frames")
a = ap.parse_args()

src = Path(a.input).resolve()
a.width -= a.width % 2
a.height -= a.height % 2

enc = None
try:
    with sync_playwright() as p:
        br = p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
        pg = br.new_page(viewport={"width": a.width, "height": a.height}, device_scale_factor=1)
        pg.add_init_script("window.__OFFLINE__ = true;")
        pg.on("pageerror", lambda e: print("PAGE ERROR:", e, file=sys.stderr, flush=True))
        pg.on("console", lambda m: print("console:", m.text, file=sys.stderr, flush=True) if m.type == "error" else None)
        pg.goto(src.as_uri())
        pg.wait_for_timeout(300)
        pg.wait_for_function("window.__READY__ === true", timeout=30000)

        dur = a.duration
        if not dur:
            dur = pg.evaluate("(window.SCENE && SCENE.duration) || (typeof CONFIG !== 'undefined' && CONFIG.duration) || 0")
        if not dur and a.audio:
            dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", a.audio]).decode().strip())
        if not dur:
            dur = 10.0
        n = int(round(dur * a.fps))
        print(f"render {src.parent.name}: {a.width}x{a.height} @ {a.fps}fps, {dur:.2f}s, {n} frames", flush=True)

        cmd = ["ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", str(a.fps), "-i", "-"]
        if a.audio:
            cmd += ["-i", a.audio, "-c:a", "aac", "-b:a", "192k"]
        cmd += ["-t", f"{dur:.3f}", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-preset", "medium", "-movflags", "+faststart", a.output]
        enc = subprocess.Popen(cmd, stdin=subprocess.PIPE)

        SET_T = """t => {
          document.getAnimations().forEach(x => { x.pause(); x.currentTime = t * 1000; });
          if (window.renderFrame) window.renderFrame(t);
        }"""
        for i in range(n):
            pg.evaluate(SET_T, i / a.fps)
            enc.stdin.write(pg.screenshot(type="jpeg", quality=a.quality))
            if (i + 1) % 30 == 0 or i + 1 == n:
                print(f"  {i + 1}/{n}", flush=True)
        br.close()
finally:
    if enc:
        enc.stdin.close()
        enc.wait()

if enc is None or enc.returncode != 0:
    sys.exit("render failed")
print("done:", a.output, flush=True)

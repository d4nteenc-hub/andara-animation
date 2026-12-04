import argparse
import hashlib
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser(description="Render an Andara project (index.html + scene.js) to MP4 in resumable parts of about 60 seconds, with the voice-over muxed in once at the end.")
ap.add_argument("input")
ap.add_argument("output", help="MP4 path, or with --at the folder for the PNG stills")
ap.add_argument("--audio", default=None)
ap.add_argument("--fps", type=int, default=30)
ap.add_argument("--width", type=int, default=1280)
ap.add_argument("--height", type=int, default=720)
ap.add_argument("--duration", type=float, default=0, help="0 = use SCENE.duration from scene.js")
ap.add_argument("--quality", type=int, default=92, help="jpeg quality of captured frames")
ap.add_argument("--at", default=None, help="comma separated seconds, e.g. 12,95,300: save PNG stills only")
ap.add_argument("--part", type=float, default=60, help="seconds per part")
a = ap.parse_args()

src = Path(a.input).resolve()
a.width -= a.width % 2
a.height -= a.height % 2

SET_T = """t => {
  document.getAnimations().forEach(x => { x.pause(); x.currentTime = t * 1000; });
  if (window.renderFrame) window.renderFrame(t);
}"""


def project_files():
    html = src.read_text(encoding="utf-8")
    files = [src]
    for ref in re.findall(r"""src\s*=\s*["']([^"']+)["']""", html):
        p = (src.parent / ref).resolve()
        if p.is_file():
            files.append(p)
    return files


def signature(dur, n):
    h = hashlib.sha256()
    for p in project_files():
        h.update(p.name.encode())
        h.update(p.read_bytes())
    h.update(json.dumps([a.width, a.height, a.fps, round(dur, 3), n, a.quality]).encode())
    return h.hexdigest()


def open_page(p):
    br = p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    pg = br.new_page(viewport={"width": a.width, "height": a.height}, device_scale_factor=1)
    pg.add_init_script("window.__OFFLINE__ = true;")
    pg.on("pageerror", lambda e: print("PAGE ERROR:", e, file=sys.stderr, flush=True))
    pg.on("console", lambda m: print("console:", m.text, file=sys.stderr, flush=True) if m.type == "error" else None)
    pg.goto(src.as_uri())
    pg.wait_for_timeout(300)
    pg.wait_for_function("window.__READY__ === true", timeout=30000)
    return br, pg


def scene_duration(pg):
    dur = a.duration
    if not dur:
        dur = pg.evaluate("(window.SCENE && SCENE.duration) || 0")
    if not dur and a.audio:
        dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", a.audio]).decode().strip())
    return dur or 10.0


def stills(pg, dur):
    out = Path(a.output)
    out.mkdir(parents=True, exist_ok=True)
    for s in [x.strip() for x in a.at.split(",") if x.strip()]:
        t = float(s)
        if t > dur:
            print(f"  {s}s is past the end ({dur:.2f}s), using the last frame", flush=True)
            t = max(0.0, dur - 1.0 / a.fps)
        pg.evaluate(SET_T, t)
        f = out / f"at_{s}s.png"
        pg.screenshot(path=str(f))
        print("  still:", f, flush=True)


def encode_part(pg, f0, f1, path):
    tmp = path.with_name(path.stem + ".tmp.mp4")
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", str(a.fps), "-i", "-",
           "-frames:v", str(f1 - f0), "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-preset", "medium", str(tmp)]
    enc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    try:
        for i in range(f0, f1):
            pg.evaluate(SET_T, i / a.fps)
            enc.stdin.write(pg.screenshot(type="jpeg", quality=a.quality))
            if (i + 1) % 30 == 0 or i + 1 == f1:
                print(f"  {i + 1}/{N}", flush=True)
    finally:
        enc.stdin.close()
        enc.wait()
    if enc.returncode != 0:
        sys.exit("render failed in " + path.name)
    tmp.replace(path)


def assemble(parts, dur):
    work = parts[0].parent
    lst = work / "list.txt"
    lst.write_text("".join(f"file '{p.name}'\n" for p in parts), encoding="utf-8")
    joined = work / "joined.mp4"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", str(joined)], check=True)
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-i", str(joined)]
    if a.audio:
        cmd += ["-i", a.audio, "-map", "0:v:0", "-map", "1:a:0", "-c:a", "aac", "-b:a", "192k"]
    cmd += ["-c:v", "copy", "-t", f"{dur:.3f}", "-movflags", "+faststart", a.output]
    subprocess.run(cmd, check=True)


with sync_playwright() as p:
    br, pg = open_page(p)
    dur = scene_duration(pg)
    if a.at:
        print(f"stills {src.parent.name}: {a.width}x{a.height}, {dur:.2f}s", flush=True)
        stills(pg, dur)
        br.close()
        print("done:", a.output, flush=True)
        sys.exit(0)

    N = int(round(dur * a.fps))
    size = max(1, int(round(a.part * a.fps)))
    ranges = [(f, min(N, f + size)) for f in range(0, N, size)]
    work = Path(a.output).resolve().with_name(Path(a.output).name + ".parts")
    sig = signature(dur, N)
    meta = work / "render.json"
    if work.exists():
        old = json.loads(meta.read_text()) if meta.exists() else {}
        if old.get("signature") != sig:
            print("project, size or fps changed: old parts discarded", flush=True)
            shutil.rmtree(work)
    work.mkdir(parents=True, exist_ok=True)
    meta.write_text(json.dumps({"signature": sig, "frames": N, "fps": a.fps, "size": [a.width, a.height]}))
    for t in work.glob("*.tmp.mp4"):
        t.unlink()

    print(f"render {src.parent.name}: {a.width}x{a.height} @ {a.fps}fps, {dur:.2f}s, {N} frames, {len(ranges)} parts", flush=True)
    parts = []
    for k, (f0, f1) in enumerate(ranges):
        path = work / f"part_{k:04d}.mp4"
        parts.append(path)
        if path.exists():
            print(f"  part {k + 1}/{len(ranges)} already done, skipped", flush=True)
            continue
        print(f"  part {k + 1}/{len(ranges)}: frames {f0}-{f1 - 1}", flush=True)
        encode_part(pg, f0, f1, path)
    br.close()

assemble(parts, dur)
shutil.rmtree(work)
print("done:", a.output, flush=True)

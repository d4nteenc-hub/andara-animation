#!/usr/bin/env python3
"""Create an Andara project folder (engine + renderer + director scene.js + index.html [+ three.js]).

  python new_project.py --mode 2d --out /mnt/user-data/outputs/<name>-2d
  python new_project.py --mode 3d --out /mnt/user-data/outputs/<name>-3d

Only scene.js is meant to be edited. engine.js and render2d.js/render3d.js are the locked style.
"""
import argparse, shutil, sys
from pathlib import Path

ap = argparse.ArgumentParser()
ap.add_argument("--mode", choices=["2d", "3d"], required=True)
ap.add_argument("--out", required=True)
a = ap.parse_args()

skill = Path(__file__).resolve().parent.parent
out = Path(a.out); out.mkdir(parents=True, exist_ok=True)
for f in ("engine.js", f"render{a.mode}.js"):
    shutil.copy(skill / "assets" / "engine" / f, out / f)
shutil.copy(skill / "assets" / "project" / "scene.js", out / "scene.js")

if a.mode == "3d":
    shutil.copy(skill / "assets" / "three.r128.min.js", out / "three.min.js")
    html = """<!DOCTYPE html>
<html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Andara Animation 3D</title>
<style>html,body{margin:0;height:100%;background:#0A0612;overflow:hidden}#stage{position:relative;width:100vw;height:100vh}
#vg{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 55%,rgba(10,6,18,0) 55%,rgba(10,6,18,.55) 100%)}</style></head>
<body><div id="stage"><div id="vg"></div></div>
<script src="three.min.js"></script><script src="engine.js"></script><script src="render3d.js"></script><script src="scene.js"></script></body></html>
"""
else:
    html = """<!DOCTYPE html>
<html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Andara Animation 2D</title>
<style>html,body{margin:0;height:100%;background:#0A0612;overflow:hidden}#stage{width:100vw;height:100vh}#stage svg{display:block;width:100%;height:100%}</style></head>
<body><div id="stage"></div>
<script src="engine.js"></script><script src="render2d.js"></script><script src="scene.js"></script></body></html>
"""
(out / "index.html").write_text(html, encoding="utf-8")
print("project ready:", out, "(edit scene.js only)")

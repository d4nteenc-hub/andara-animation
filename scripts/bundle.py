#!/usr/bin/env python3
"""Bundle a project into ONE self-contained JavaScript file (engine + renderer + scene).

  python bundle.py PROJECT_DIR animation.js

The bundle builds its own #stage (and a vignette for 3D) if the page has none, and loads three.js from the cdnjs CDN
when running in 3D without a global THREE. So it works from a page as small as:  <script src="animation.js"></script>
"""
import re, sys
from pathlib import Path

proj = Path(sys.argv[1]); out = Path(sys.argv[2])
mode = "3d" if (proj / "render3d.js").exists() else "2d"
parts = [(proj / n).read_text(encoding="utf-8") for n in ("engine.js", f"render{mode}.js", "scene.js")]
vg = """var v=document.createElement('div');v.id='vg';v.style.cssText='position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 55%,rgba(10,6,18,0) 55%,rgba(10,6,18,.55) 100%)';d.appendChild(v);""" if mode == "3d" else ""
css = "html,body{margin:0;height:100%;background:#0A0612;overflow:hidden}#stage{position:relative;width:100vw;height:100vh}" + ("" if mode == "3d" else "#stage svg{display:block;width:100%;height:100%}")
js = f"""/* Andara Animation bundle ({mode.upper()}): engine + renderer + scene in one file.
   Use:  <script src="animation.js"></script>  in any HTML page. */
(function () {{
  function main() {{
{chr(10).join(parts)}
  }}
  function mount() {{
    if (!document.getElementById('stage')) {{
      var s = document.createElement('style'); s.textContent = '{css}'; document.head.appendChild(s);
      var d = document.createElement('div'); d.id = 'stage'; document.body.appendChild(d); {vg}
    }}
    main();
  }}
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
}})();
"""
out.write_text(js, encoding="utf-8")
print("bundle written:", out, f"({len(js)//1024} KB, {mode})")

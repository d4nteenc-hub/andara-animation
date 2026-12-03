import re
import sys
from pathlib import Path

KEYWORDS = {"return", "typeof", "instanceof", "in", "of", "new", "delete", "void", "throw", "case", "do", "else", "yield", "await"}
REGEX_AFTER = set("(,=:[!&|?{};+-*%<>~^")


def is_ident(ch):
    return ch.isalnum() or ch in "_$"


def strip_js(src):
    out = []
    n = len(src)
    i = 0
    depth = 0
    tmpl = []

    def line_blank():
        k = len(out) - 1
        while k >= 0 and out[k] != "\n":
            if out[k] not in " \t":
                return False
            k -= 1
        return True

    def trim_line():
        while out and out[-1] in " \t":
            out.pop()

    def last_token():
        k = len(out) - 1
        while k >= 0 and out[k] in " \t\r\n":
            k -= 1
        if k < 0:
            return ""
        if not is_ident(out[k]):
            return out[k]
        e = k
        while k >= 0 and is_ident(out[k]):
            k -= 1
        return "".join(out[k + 1:e + 1])

    def template(j):
        while j < n:
            ch = src[j]
            if ch == "\\":
                j += 2
                continue
            if ch == "`":
                return j + 1, False
            if ch == "$" and src[j + 1:j + 2] == "{":
                return j + 2, True
            j += 1
        return n, False

    def skip_spaces(j):
        while j < n and src[j] in " \t":
            j += 1
        return j

    while i < n:
        c = src[i]
        d = src[i + 1] if i + 1 < n else ""
        if c in "'\"":
            j = i + 1
            while j < n and src[j] != c and src[j] != "\n":
                j += 2 if src[j] == "\\" else 1
            out.extend(src[i:j + 1])
            i = j + 1
        elif c == "`":
            j, opened = template(i + 1)
            out.extend(src[i:j])
            i = j
            if opened:
                tmpl.append(depth)
                depth += 1
        elif c == "{":
            depth += 1
            out.append(c)
            i += 1
        elif c == "}":
            depth -= 1
            if tmpl and depth == tmpl[-1]:
                tmpl.pop()
                j, opened = template(i + 1)
                out.extend(src[i:j])
                i = j
                if opened:
                    tmpl.append(depth)
                    depth += 1
            else:
                out.append(c)
                i += 1
        elif c == "/" and d == "/":
            while i < n and src[i] != "\n":
                i += 1
            trim_line()
            if line_blank() and i < n:
                i += 1
        elif c == "/" and d == "*":
            end = src.find("*/", i + 2)
            i = n if end < 0 else end + 2
            k = skip_spaces(i)
            if line_blank():
                trim_line()
                i = k + 1 if k < n and src[k] == "\n" else k
            elif k >= n or src[k] == "\n":
                trim_line()
                i = k
            elif out and is_ident(out[-1]) and is_ident(src[i]):
                out.append(" ")
        elif c == "/":
            tok = last_token()
            if tok == "" or tok in REGEX_AFTER or tok in KEYWORDS:
                j = i + 1
                in_class = False
                while j < n and src[j] != "\n":
                    ch = src[j]
                    if ch == "\\":
                        j += 2
                        continue
                    if ch == "[":
                        in_class = True
                    elif ch == "]":
                        in_class = False
                    elif ch == "/" and not in_class:
                        break
                    j += 1
                j += 1
                while j < n and is_ident(src[j]):
                    j += 1
                out.extend(src[i:j])
                i = j
            else:
                out.append(c)
                i += 1
        else:
            out.append(c)
            i += 1
    text = "".join(out)
    text = re.sub(r"\n[ \t]*\n(?:[ \t]*\n)+", "\n\n", text)
    return text.lstrip("\n")


def bundle(proj, out):
    mode = "3d" if (proj / "render3d.js").exists() else "2d"
    parts = [strip_js((proj / n).read_text(encoding="utf-8")).strip() for n in ("engine.js", f"render{mode}.js", "scene.js")]
    vg = "var v=document.createElement('div');v.id='vg';v.style.cssText='position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 55%,rgba(10,6,18,0) 55%,rgba(10,6,18,.55) 100%)';d.appendChild(v);" if mode == "3d" else ""
    css = "html,body{margin:0;height:100%;background:#0A0612;overflow:hidden}#stage{position:relative;width:100vw;height:100vh}" + ("" if mode == "3d" else "#stage svg{display:block;width:100%;height:100%}")
    js = f"""(function () {{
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
    print("bundle written:", out, f"({len(js) // 1024} KB, {mode})")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit("usage: python3 bundle.py PROJECT_DIR OUT.js")
    bundle(Path(sys.argv[1]), Path(sys.argv[2]))

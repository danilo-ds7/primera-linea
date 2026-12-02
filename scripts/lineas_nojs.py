#!/usr/bin/env python3
"""Rehace la versión de lectura sin JavaScript (<div class="nojs">…</noscript>) de una línea de tiempo
a partir de su `const DATA`, para que coincida con los textos actuales.

Usa la misma plantilla que scripts/lineas_generar.py. Conserva el encabezado (título, epígrafe, aviso)
y regenera los hitos y la lista de fuentes.

Uso: python3 scripts/lineas_nojs.py estudios/lineas/<slug>.html [--check]
  --check: no escribe; termina con error si la versión de lectura no coincide con DATA.
"""
import html, json, re, sys

PAT_DATA = re.compile(r"^const DATA = (\{.*?\});\s*$", re.M | re.S)


def plano(t):
    t = re.sub(r"\[\[[a-z]+:[^|\]]*\|([^\]]*)\]\]", r"\1", t or "")
    return html.escape(t)


def cuerpo(DATA):
    out = []
    for i, e in enumerate(DATA["events"]):
        out.append(f'<p class="era">{html.escape(DATA["eranames"][str(e["era"])])}</p><h2>{i+1}. {html.escape(e["title"])}</h2><p class="d">{html.escape(e["date"])}</p><p>{plano(e["text"])}</p>')
        if e.get("det"):
            out.append(f'<div class="det">{plano(e["det"])}</div>')
        if e.get("com"):
            out.append("<ul>" + "".join(f"<li><b>{html.escape(w)}</b>: {plano(x)}</li>" for w, x in e["com"]) + "</ul>")
        md = e.get("media") or {}
        if md.get("tipo") == "escritura":
            r = DATA["refs"][md["ref"]]
            if r.get("he"):
                cls = "gr" if r.get("lang") == "el" else "he"
                out.append(f'<div class="{cls}">{html.escape(re.sub("‸[^‸]+‸", "", r["he"]))}</div>')
            out.append(f'<p><i>{html.escape(r["tr"])}</i></p>')
        if e.get("refs"):
            out.append('<p class="r">Referencias: ' + "; ".join(html.escape(DATA["refs"][k]["label"]) for k in e["refs"]) + "</p>")
    fu = sorted((r["apa"] for r in DATA["refs"].values() if r.get("apa")), key=str.lower)
    out.append("<h2>Fuentes</h2><ol>" + "".join(f"<li>{html.escape(a)}</li>" for a in fu) + "</ol></div></noscript>")
    return "".join(out)


def main():
    ruta = sys.argv[1]
    s = open(ruta, encoding="utf-8").read()
    DATA = json.loads(PAT_DATA.search(s).group(1))
    m = re.search(r'<div class="nojs">.*?</noscript>', s, re.S)
    bloque = m.group(0)
    i = bloque.index('<p class="era">')
    nuevo = bloque[:i] + cuerpo(DATA)
    if "--check" in sys.argv:
        if nuevo != bloque:
            sys.exit(f"{ruta}: la versión de lectura no coincide con DATA")
        print(f"{ruta}: OK")
        return
    s = s[:m.start()] + nuevo + s[m.end():]
    open(ruta, "w", encoding="utf-8").write(s)
    print(f"{ruta}: versión de lectura regenerada")


if __name__ == "__main__":
    main()

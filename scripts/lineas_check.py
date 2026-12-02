#!/usr/bin/env python3
"""Verifica que una línea de tiempo editada conserva sus invariantes.

Uso:
  python3 scripts/lineas_check.py ORIGINAL.html NUEVO.html
  python3 scripts/lineas_check.py --extract ARCHIVO.html SALIDA.json   (escribe DATA formateado)
  python3 scripts/lineas_check.py --inject ARCHIVO.html DATA.json       (reemplaza DATA en el html)

Invariantes:
- Fuera de `const DATA = …;` el html no cambia.
- Misma estructura: mismas claves, mismos eventos, mismo orden; solo cambian cadenas de texto.
- Campos no textuales (y, era, tono, int, refs, vinc, media, sites, geo…) idénticos.
- En cada cadena editada se conservan: referencias bíblicas, cifras, marcadores [[…]],
  citas entre «» y nombres entre comillas de autor (el texto de las citas no cambia).
"""
import json, re, sys
from collections import Counter

PAT_DATA = re.compile(r"^const DATA = (\{.*?\});\s*$", re.M | re.S)
LIBROS = r"(?:Gn|Éx|Ex|Lv|Nm|Dt|Jos|Jue|Rt|1 ?S|2 ?S|1 ?R|2 ?R|1 ?Cr|2 ?Cr|Esd|Neh|Est|Job|Sal|Pr|Ec|Cnt|Is|Jer|Lm|Ez|Dn|Os|Jl|Am|Abd|Jon|Mi|Nah|Hab|Sof|Hag|Zac|Mal|Mt|Mc|Lc|Jn|Hch|Ro|1 ?Co|2 ?Co|Gá|Ef|Flp|Fil|Col|1 ?Ts|2 ?Ts|1 ?Ti|2 ?Ti|Tit|Flm|He|Stg|1 ?P|2 ?P|1 ?Jn|2 ?Jn|3 ?Jn|Jud|Ap|Génesis|Éxodo|Levítico|Números|Deuteronomio|Josué|Jueces|Rut|Samuel|Reyes|Crónicas|Esdras|Nehemías|Ester|Salmos?|Proverbios|Eclesiastés|Isaías|Jeremías|Lamentaciones|Ezequiel|Daniel|Oseas|Joel|Amós|Abdías|Jonás|Miqueas|Nahúm|Habacuc|Sofonías|Hageo|Zacarías|Malaquías|Mateo|Marcos|Lucas|Juan|Hechos|Romanos|Corintios|Gálatas|Efesios|Filipenses|Colosenses|Tesalonicenses|Timoteo|Tito|Filemón|Hebreos|Santiago|Pedro|Judas|Apocalipsis)"
PAT_REF = re.compile(LIBROS + r"\.?\s+\d+(?::\d+(?:[-–]\d+)?)?")
PAT_NUM = re.compile(r"\d+(?:[.,]\d+)*")
PAT_MARK = re.compile(r"\[\[[^\]]*\]\]")
PAT_QUOTE = re.compile(r"«[^»]*»")


def datos(html):
    m = PAT_DATA.search(html)
    if not m:
        sys.exit("no se encontró const DATA")
    return m, json.loads(m.group(1))


def inv(s):
    return {
        "referencias": Counter(m.group(0).replace(" ", "") for m in PAT_REF.finditer(s)),
        "cifras": Counter(PAT_NUM.findall(s)),
        "marcadores [[…]]": Counter(PAT_MARK.findall(s)),
        "citas «…»": Counter(PAT_QUOTE.findall(s)),
    }


def comparar(a, b, ruta, errores, pal):
    if type(a) != type(b):
        errores.append(f"{ruta}: cambió el tipo")
        return
    if isinstance(a, dict):
        if list(a.keys()) != list(b.keys()):
            errores.append(f"{ruta}: cambiaron las claves")
            return
        for k in a:
            comparar(a[k], b[k], f"{ruta}.{k}", errores, pal)
    elif isinstance(a, list):
        if len(a) != len(b):
            errores.append(f"{ruta}: cambió el largo de la lista ({len(a)} → {len(b)})")
            return
        for i, (x, y) in enumerate(zip(a, b)):
            comparar(x, y, f"{ruta}[{i}]", errores, pal)
    elif isinstance(a, str):
        pal[0] += len(a.split()); pal[1] += len(b.split())
        if a == b:
            return
        ia, ib = inv(a), inv(b)
        for k in ia:
            if ia[k] != ib[k]:
                falt = ia[k] - ib[k]; nue = ib[k] - ia[k]
                errores.append(f"{ruta}: {k} distintos; faltan {dict(falt)} nuevos {dict(nue)}")
    else:
        if a != b:
            errores.append(f"{ruta}: cambió un valor no textual")


def main():
    if sys.argv[1] == "--extract":
        _, d = datos(open(sys.argv[2], encoding="utf-8").read())
        json.dump(d, open(sys.argv[3], "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        return
    if sys.argv[1] == "--inject":
        html = open(sys.argv[2], encoding="utf-8").read()
        m, _ = datos(html)
        d = json.load(open(sys.argv[3], encoding="utf-8"))
        nuevo = html[:m.start(1)] + json.dumps(d, ensure_ascii=False) + html[m.end(1):]
        open(sys.argv[2], "w", encoding="utf-8").write(nuevo)
        print("DATA reemplazado")
        return
    h1 = open(sys.argv[1], encoding="utf-8").read(); h2 = open(sys.argv[2], encoding="utf-8").read()
    m1, d1 = datos(h1); m2, d2 = datos(h2)
    errores = []
    if h1[:m1.start(1)] != h2[:m2.start(1)] or h1[m1.end(1):] != h2[m2.end(1):]:
        errores.append("cambió el html fuera de DATA")
    pal = [0, 0]
    comparar(d1, d2, "DATA", errores, pal)
    print(f"palabras en DATA: {pal[0]} → {pal[1]} ({(pal[1]-pal[0])*100/max(pal[0],1):+.1f} %)")
    if errores:
        print("\n".join(errores[:60]))
        print(f"ERRORES: {len(errores)}")
        sys.exit(1)
    print("OK: invariantes conservados")


if __name__ == "__main__":
    main()

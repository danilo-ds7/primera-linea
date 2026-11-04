#!/usr/bin/env python3
"""Concordancia por número Strong para «Ejemplos de uso» (app móvil y Lector).

Lee app/morfo/he/*.json (hebreo de Leningrado) y app/morfo/sbl/*.json (griego SBL),
y escribe app/estudio/concordancia-h.json y app/estudio/concordancia-g.json:
    { "H2617": [total, ["libro.cap.ver", ...]], ... }
Cada lista guarda hasta MAX citas distintas, en orden canónico. Volver a correrlo si cambian los léxicos.
"""
import glob
import json
import os

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MAX = 150


def construir(carpeta: str) -> dict:
    total: dict[str, int] = {}
    citas: dict[str, list[str]] = {}
    archivos = sorted(glob.glob(os.path.join(RAIZ, 'app', 'morfo', carpeta, 'g*.json')), key=lambda p: int(os.path.basename(p)[1:-5]))
    for ruta in archivos:
        with open(ruta, encoding='utf-8') as f:
            datos = json.load(f)
        for libro in sorted(datos, key=int):
            for cap in sorted(datos[libro], key=int):
                for ver in sorted(datos[libro][cap], key=int):
                    ref = f'{libro}.{cap}.{ver}'
                    vistos = set()
                    for tok in datos[libro][cap][ver]:
                        for s in str(tok[1]).split('/'):
                            s = s.strip()
                            if not s or s[0] not in 'HG':
                                continue
                            total[s] = total.get(s, 0) + 1
                            if s in vistos:
                                continue
                            vistos.add(s)
                            l = citas.setdefault(s, [])
                            if len(l) < MAX:
                                l.append(ref)
    return {s: [total[s], citas.get(s, [])] for s in sorted(total, key=lambda x: (x[0], int(''.join(ch for ch in x[1:] if ch.isdigit()) or 0), x))}


def main() -> None:
    for carpeta, nombre in (('he', 'h'), ('sbl', 'g')):
        datos = construir(carpeta)
        destino = os.path.join(RAIZ, 'app', 'estudio', f'concordancia-{nombre}.json')
        with open(destino, 'w', encoding='utf-8') as f:
            json.dump(datos, f, ensure_ascii=False, separators=(',', ':'))
        print(destino, len(datos), 'números', os.path.getsize(destino) // 1024, 'KB')


if __name__ == '__main__':
    main()

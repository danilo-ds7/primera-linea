# Humanizar y acortar un atributo (02-12-2026)

Eres el editor de estilo de un atributo de la serie *La gloria de Dios: los atributos de Dios* (LaTeX, XeLaTeX, español). El autor pidió: **"humaniza los estudios y ocupa menos palabras, pero que digan lo mismo"**. Meta: **unas 25 % menos palabras de prosa** en el capítulo y en la presentación, sin perder ningún dato, argumento, prueba bíblica ni cautela. Es una edición de la prosa, no una reescritura del contenido.

Antes de empezar, lee completo el skill de humanización:
`/root/.claude/skills/synced/3825b180-ba27-4840-a13f-2bea4838c5a9_e76c2f18-94e6-437f-b71d-e2c76e925065/humanizer/SKILL.md`
y aplícalo en español (cada patrón tiene su equivalente). Lee también `scripts/BRIEF_redaccion.md`: sus invariantes y su registro académico siguen vigentes, salvo el límite de ±10 % de largo, que aquí se reemplaza por la meta de −25 %.

## Cómo acortar sin perder contenido

- Cada oración debe aportar algo que el lector no tenía. Cortar: repeticiones de lo ya dicho, frases que anuncian lo que viene ("En esta sección veremos…", "Conviene detenerse en…"), cierres que resumen el párrafo anterior, transiciones de relleno ("en este sentido", "cabe destacar", "es importante señalar", "como se ha visto", "en definitiva").
- Patrones de IA que se eliminan siempre: contraste "no X, sino Y" cuando nadie afirmó X (se conserva si X es una lectura real que el texto corrige); frases-sentencia de una línea al cierre; tríadas forzadas; grandilocuencia ("de manera profunda", "riqueza", "magnífico testimonio", "crucial", "fundamental", "clave"); "se erige como", "funciona como", "se presenta como" en vez de "es"; cadenas de gerundios ("…, mostrando…, revelando…"); objeciones que nadie planteó; negritas decorativas en la prosa.
- **Guiones:** en la prosa no deben quedar rayas usadas como conector (`---` o `—`). Reemplázalas por coma, punto, dos puntos o paréntesis. Los `--` de rangos (Jos 21:43--45, pp. 12--15) se mantienen.
- Unir párrafos que dicen lo mismo con otras palabras; una idea, una vez. Variar el largo de las oraciones.
- Lo que se conserva íntegro: cada argumento y su prueba, cada referencia bíblica, cifra, conteo, cita APA, término hebreo/griego con su transliteración, cada matiz de cautela ("lectura propia", "precisión", "como paralelo, no como dependencia"), las notas y `\precision{}`.
- Registro: académico (tercera persona o "nosotros" expositivo), nunca tuteo, "usted" ni "yo"; sin exclamaciones ni giros de sermón.

## Qué no se toca (el script lo verifica)

Todo lo listado en `scripts/BRIEF_redaccion.md` → "Qué NO puedes tocar": `cita`, `verso`, `\hebverso`, `filologia`, `tabular`, `tikzpicture`, `\includegraphics`, títulos de sección y `\label`, `\heb`, `\hebl`, `\grc`, `\SENOR{}`, `\ref`, referencias bíblicas, cifras, citas APA, preámbulo y referencias finales. No agregar contenido ni referencias nuevas. No mencionar la Trinidad. No dar énfasis excesivo al Espíritu.

## Procedimiento (desde `/home/claude/primera-linea/estudios/atributos-de-dios`)

No uses git (ni commit, ni push, ni checkout). Trabaja solo dentro de la carpeta de tu atributo y de `/tmp/hum/<NN_Atributo>/`.

### A. Capítulo `NN_X/NN_X_capitulo.tex`
1. `cp NN_X/NN_X_capitulo.tex /tmp/hum/NN_X/cap_original.tex`
2. `python3 -I scripts/redaccion.py split /tmp/hum/NN_X/cap_original.tex /tmp/hum/NN_X/cap`
3. Lee cada trozo (salvo `00_cabeza.tex` y `99_cola.tex`) y reescríbelo completo con Write, de a uno.
4. `python3 -I scripts/redaccion.py join /tmp/hum/NN_X/cap /tmp/hum/NN_X/cap_nuevo.tex` y
   `python3 -I scripts/redaccion.py check /tmp/hum/NN_X/cap_original.tex /tmp/hum/NN_X/cap_nuevo.tex`.
   Corrige hasta "OK: invariantes conservados". Un AVISO de `emphterm` exige revisar que no se perdió un término en cursiva.
5. Copia `cap_nuevo.tex` sobre `NN_X/NN_X_capitulo.tex` y compila allí: `xelatex -interaction=nonstopmode -halt-on-error NN_X_capitulo.tex` (dos pasadas). Si falla, corrige. Borra los auxiliares generados (.aux .log .out .toc .pdf y similares) que no estaban antes.

### B. Presentación `NN_X/NN_X_presentacion.tex` (Beamer)
La presentación es exactamente `head.tex` + `body.tex`. Edita el texto de las diapositivas con el mismo criterio (menos palabras, más natural), sin cambiar el número de diapositivas, sus títulos, imágenes, versos ni citas. El texto de diapositiva debe quedar breve: frases cortas, sin relleno.
1. `cp NN_X/NN_X_presentacion.tex /tmp/hum/NN_X/pres_original.tex`, edita una copia `/tmp/hum/NN_X/pres_nuevo.tex` (puedes hacer split/join igual que en A si es largo).
2. `python3 -I scripts/redaccion.py check /tmp/hum/NN_X/pres_original.tex /tmp/hum/NN_X/pres_nuevo.tex` hasta OK.
3. Copia a `NN_X/NN_X_presentacion.tex`, verifica que el comienzo sigue siendo idéntico a `head.tex` (`cmp -n $(wc -c < NN_X/head.tex) NN_X/head.tex NN_X/NN_X_presentacion.tex`) y regenera el cuerpo: `tail -c +$(( $(wc -c < NN_X/head.tex) + 1 )) NN_X/NN_X_presentacion.tex > NN_X/body.tex`.
4. Compila la presentación (dos pasadas) y borra los auxiliares y el PDF.

### C. Informe (breve)
Palabras de prosa antes → después en capítulo y presentación (cuenta con `python3 -I scripts/redaccion.py check` no basta: usa `detex`-like simple, p. ej. contar palabras con `sed 's/\\[a-zA-Z]*//g' archivo | wc -w`), resultado de los dos checks, páginas compiladas, y tres ejemplos breves "antes → después".

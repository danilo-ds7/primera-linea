# Humanizar las líneas de tiempo y las páginas del sitio «Conociendo» (02-12-2026)

Pedido del autor (Danilo Gómez Correa): **humanizar todo** y usar menos palabras diciendo lo mismo, como ya se hizo con los estudios. Meta: **unas 25 % menos palabras** en la prosa editable, sin perder datos, referencias, fechas, citas ni cautelas.

## Lecturas obligatorias
1. El skill de humanización (aplicarlo en español):
   `/root/.claude/skills/synced/3825b180-ba27-4840-a13f-2bea4838c5a9_e76c2f18-94e6-437f-b71d-e2c76e925065/humanizer/SKILL.md`
2. `estudios/BRIEF_humanizar_series.md`, sección «Criterios» (vale igual aquí).

## Reglas propias del sitio
- Registro académico y cercano; sin tuteo ni «usted» en los estudios y líneas. En la portada y páginas personales (Sobre mí, Contacto) se mantiene la voz que ya tienen (Danilo habla en primera persona de sí mismo); no se convierte a tercera persona.
- **Neutralidad (decisión del autor):** ninguna referencia a iglesias, denominaciones, ministerios ni pastores. Autores académicos sí, por su nombre y sin afiliación institucional («Miguel Núñez», no «el pastor Miguel Núñez»). Si aparece una mención así, quítala si es solo afiliación; si sostiene un dato, deja el dato e infórmalo.
- Nombre del sitio: **Conociendo**. No usar «Yada» ni «Primera Línea» como nombre (la obra *Yadayim* no se toca).
- No inventar datos ni fuentes. Si algo no tiene fuente o no sabes, no lo resuelvas: anótalo en el informe como pregunta para el autor.
- No dar énfasis excesivo al Espíritu. No mencionar la Trinidad.

## A. Líneas de tiempo (`estudios/lineas/<slug>.html` + `lineas/<slug>.qmd`)
El texto vive en `const DATA = {…};` dentro del html. Procedimiento (desde `/home/claude/primera-linea`):
1. `cp estudios/lineas/<slug>.html /tmp/hum3/<slug>/original.html`
2. `python3 -I scripts/lineas_check.py --extract estudios/lineas/<slug>.html /tmp/hum3/<slug>/data.json`
3. Edita **solo cadenas de texto** en `data.json` (con un script Python que cargue y guarde el JSON con `ensure_ascii=False`, o editando el archivo): campos `title`, `text`, `det`, `detl`, los comentarios `com` (el texto del comentario, nunca el nombre del autor), el glosario `glos` y la `portada`. No cambies claves, número de eventos ni campos no textuales (`y`, `date`, `era`, `tono`, `int`, `refs`, `vinc`, `media`, `sites`, `geo`, `altars`, `bands`…). Los marcadores `[[glos:…|…]]` y similares se conservan exactos. Las citas «…» de la Biblia o de autores no se tocan. Los `title` solo si suenan a máquina, y breves.
4. `python3 -I scripts/lineas_check.py --inject /tmp/hum3/<slug>/nuevo.html /tmp/hum3/<slug>/data.json` (sobre una copia `nuevo.html` del original) y luego `python3 -I scripts/lineas_check.py /tmp/hum3/<slug>/original.html /tmp/hum3/<slug>/nuevo.html` hasta «OK: invariantes conservados».
5. Copia `nuevo.html` sobre `estudios/lineas/<slug>.html`.
6. Prueba que el sitio sigue generando la línea: `python3 scripts/lineas.py` debe terminar sin error (genera archivos en `lineas/`; después borra lo que haya generado y que no estaba antes: compara con `git status --short lineas/` y deja solo tus cambios en `lineas/<slug>.qmd`; NO uses git para commitear).
7. Humaniza también la introducción `lineas/<slug>.qmd` (solo la prosa; no toques el YAML, los `{{< include >}}`, ni los bloques html).

## B. Páginas del sitio (`*.qmd` en la raíz)
Edita solo la prosa en Markdown. No toques el YAML de cabecera, los bloques ```{=html}```, atributos `{.clase}`, enlaces (URLs), shortcodes ni la estructura de secciones. Si dentro de un bloque html hay texto visible (párrafos, tarjetas), puedes humanizar ese texto sin tocar etiquetas, clases ni atributos. Conserva toda referencia bíblica, cita y versión indicada (RV 1909/1960).
Verifica que `quarto` no sea necesario: basta revisar con `git diff --stat` que solo cambió prosa (no usar git para commitear).

## Informe (breve)
Palabras antes → después, resultado del verificador (líneas), lista de archivos cambiados, tres ejemplos antes → después y las preguntas de contenido o de fuentes para el autor (sin resolverlas por tu cuenta). No uses git (ni commit, ni push, ni checkout).

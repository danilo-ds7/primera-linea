# Humanizar y acortar un estudio de las series Festividades santas e Israel (02-12-2026)

Pedido del autor (Danilo Gómez Correa): **«humaniza los estudios y ocupa menos palabras, pero que digan lo mismo»**. Es el mismo trabajo ya hecho en la serie de los atributos de Dios. Meta: **unas 25 % menos palabras de prosa** en el capítulo y en la presentación, sin perder ningún dato, argumento, prueba bíblica ni cautela. Se edita la prosa; el contenido no cambia.

## Lecturas obligatorias antes de empezar
1. El skill de humanización, completo, aplicado en español:
   `/root/.claude/skills/synced/3825b180-ba27-4840-a13f-2bea4838c5a9_e76c2f18-94e6-437f-b71d-e2c76e925065/humanizer/SKILL.md`
2. `estudios/atributos-de-dios/scripts/BRIEF_humanizar.md`: criterios de corte y lo que no se toca (el procedimiento de rutas lo da este documento).
3. `estudios/atributos-de-dios/scripts/BRIEF_redaccion.md`, sección «Qué NO puedes tocar».
4. La regla de redacción de la serie: `estudios/fiestas-santas/ESTILO.md` (Festividades) o la sección «Regla de redacción» de `estudios/israel-pueblo-de-dios/README.md` (Israel). Su límite de largo queda reemplazado por la meta de −25 %.

## Criterios
- Cada oración aporta algo nuevo. Cortar repeticiones, anuncios («En esta sección veremos…»), cierres que resumen el párrafo, transiciones de relleno, contrastes «no X, sino Y» sin objetor real, frases-sentencia, tríadas forzadas, grandilocuencia, «se erige como / funciona como» en vez de «es», cadenas de gerundios, negritas decorativas en la prosa.
- **Rayas:** ninguna raya como conector en la prosa (`---` o `—`); usar coma, punto, dos puntos o paréntesis. Los `--` de rangos se mantienen.
- **Registro:** académico. Nunca tuteo ni «usted». Las preguntas de reflexión y aplicación van en **«nosotros»** (decisión del autor del 02-12-2026). Sin «yo» salvo un juicio propio ya presente y escaso. Las referencias al autor en tercera persona («las presentaciones de Danilo», «tu material») pasan a forma neutra («las presentaciones de esta serie», «el material de la serie»). No dejar notas internas dirigidas al autor («confírmame…», «que use Danilo»).
- Se conserva íntegro cada argumento y su prueba, cada referencia bíblica, cifra, cita APA, término hebreo/griego con transliteración, cada cautela y cada `\precision{}` (en su sentido).
- Nombre del sitio: «Conociendo» (si aparece «Yada» como nombre del sitio, cambiarlo; nunca tocar la obra rabínica *Yadayim*).
- No agregar contenido ni referencias. No mencionar la Trinidad. No dar énfasis excesivo al Espíritu.

## Procedimiento (desde `/home/claude/primera-linea/estudios`)
No uses git. Trabaja solo en la carpeta de tu estudio y en `/tmp/hum2/<serie>_<NN_Nombre>/`. El verificador es
`python3 -I atributos-de-dios/scripts/redaccion.py` (subcomandos `split`, `join`, `check`).

### Capítulo
1. Copia el original a `/tmp/hum2/.../cap_original.tex`; `split` en trozos; reescribe cada trozo (no la cabeza ni la cola); `join` a `cap_nuevo.tex`; `check original nuevo` hasta «OK: invariantes conservados» (revisar todo AVISO `emphterm`).
2. Copia `cap_nuevo.tex` sobre el capítulo.
3. **Israel:** el capítulo es exactamente `head_art.tex` + `body_art.tex`. Verifica que el comienzo siga idéntico a `head_art.tex` (`cmp -n`) y regenera `body_art.tex` con `tail -c +$(( $(wc -c < head_art.tex) + 1 )) NN_X_capitulo.tex > body_art.tex`.
4. Compila (XeLaTeX, dos o tres pasadas) desde la carpeta del estudio; cero errores; el capítulo puede perder páginas, no ganar.

### Presentación (Beamer)
1. Mismo número de láminas, mismos títulos, imágenes, versos, tablas, tikz y citas. Texto de lámina breve, sin relleno.
2. Edita una copia, `check` hasta OK, copia sobre la presentación.
3. Regenera el cuerpo: **Festividades** = `head.tex` + `body.tex`; **Israel** = `head_pres.tex` + `body_pres.tex`. Verifica el comienzo con `cmp -n` y regenera el body con `tail -c +…` igual que arriba.
4. Compila (dos pasadas) y verifica que el número de páginas es el mismo.

Borra todos los auxiliares y PDF que generes (deja la carpeta con los mismos archivos que tenía).

### Informe (breve)
Palabras de prosa antes → después (capítulo y presentación), resultado de los checks, páginas antes/después, tres ejemplos «antes → después» y cualquier duda de contenido que encuentres (sin corregir contenido por tu cuenta).

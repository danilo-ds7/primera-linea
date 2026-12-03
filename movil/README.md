# Conociendo · Lector — app móvil (iOS y Android)

> Conociendo al Dios de la Biblia, palabra por palabra.

App nativa en **Expo (SDK 58) + Expo Router + TypeScript**. Escribes una cita y obtienes el texto (Reina-Valera 1909), el original hebreo o griego con cada palabra tocable, las cuatro lecturas (histórica, filológica, teológica y literaria) y los pasajes paralelos. Funciona sin conexión con todo lo ya abierto, tiene tres modos (Noche, Claro, Medio) y una cuenta opcional para sincronizar los estudios guardados.

Usa **los mismos datos que la app web** del sitio (`app/` y `datos/` de este repositorio, publicados en GitHub Pages): no hay datos duplicados. Si el sitio se actualiza, la app móvil ve lo nuevo.

## Probarla en tu celular con Expo Go

1. Instala **Expo Go** en el celular (App Store o Google Play).
2. En el Mac, dentro de esta carpeta:

   ```bash
   cd movil
   npm install
   npx expo start
   ```

3. Escanea el QR que aparece en la terminal: en iPhone con la **cámara**, en Android desde **Expo Go**. El celular y el Mac deben estar en la misma red Wi-Fi (si no, usa `npx expo start --tunnel`).

Requisitos: Node.js 20 o superior. Expo Go debe ser la versión para SDK 58 (la que está hoy en las tiendas).

## Activar la cuenta (opcional)

Sin esto la app funciona como invitado y guarda todo en el teléfono.

1. Crea un proyecto gratuito en [supabase.com](https://supabase.com).
2. En **SQL Editor**, pega y ejecuta [`supabase/schema.sql`](supabase/schema.sql) (tabla `estudios` con seguridad por usuario y la función para eliminar la cuenta).
3. Copia `.env.example` como `.env` y completa `EXPO_PUBLIC_SUPABASE_URL` y `EXPO_PUBLIC_SUPABASE_ANON_KEY` (Supabase → Settings → API).
4. Para Google y Apple: actívalos en Supabase → Authentication → Providers y agrega `yada://cuenta` (y, en desarrollo, la URL `exp://…/--/cuenta` que muestra Expo) a las Redirect URLs.

## Activar el asistente IA (Claude)

Igual que el chat de DSDATA: la IA es **Claude Opus 5.5** (API de Anthropic, esfuerzo bajo, caché del prompt y respaldo automático) en una función de Netlify, [`netlify/functions/asistente.mjs`](../netlify/functions/asistente.mjs) (`POST /api/asistente`). La clave queda en Netlify; ni la app ni la web la llevan dentro. El sitio sigue en GitHub Pages.

1. Clave: console.anthropic.com → API Keys (puede ser la misma de DSDATA). Fijar un límite de gasto mensual: el asistente es público.
2. Netlify → «Add new site → Import from GitHub» → `danilo-ds7/primera-linea` (la configuración está en `netlify.toml`: solo publica la función, no renderiza Quarto). Variables: `ANTHROPIC_API_KEY` y, opcional para los embeddings de Análisis, `GEMINI_KEY`.
3. La dirección `https://<sitio>.netlify.app/api/asistente` va en `app/config.js → ia.proxy` (web) y en `movil/.env` como `EXPO_PUBLIC_ASISTENTE_URL`.

Solo responde a las páginas de `ORIGENES` (en `asistente.mjs`). Alternativa: el Worker de Cloudflare de `servidor/`. Sin servidor, `EXPO_PUBLIC_GEMINI_KEY` sirve para probar con Gemini en Expo Go.

## Asistente de estudio (IA)

Inspirado en el Asistente de Estudio de Logos, con las fuentes y el método de Conociendo (`src/app/asistente.tsx`, `src/services/investigacion.ts`):

- **Modo estudio:** la app recupera de sus datos lo que toca la pregunta (pasaje abierto, versículos de la RV1909, término del original por Strong o transliteración, diccionarios temáticos, paralelos del TSK) y la IA responde solo con eso, citando [F1], [F2]…
- **Modo investigación:** la IA arma un plan (palabras clave, pasajes, números Strong, temas), la app consulta esas fuentes y la IA responde por secciones; si las fuentes discrepan, las pone lado a lado con el texto bíblico como criterio.
- **Fuentes elegibles:** Biblia RV1909, Original y léxicos, Diccionarios, Paralelos (TSK).
- Cada respuesta muestra el plan, las **fuentes consultadas** (tocables) y las **citas bíblicas como botones**. Historial «Reciente» / «Nuevo» guardado en el teléfono, y «Compartir».
- La ficha de cada palabra tiene «Preguntar a la IA sobre esta palabra».

## Herramientas de estudio (tipo Logos)

Pestaña **Herramientas** y barra de cada pasaje:

- **Asistente IA** (`asistente.tsx`): conversa con el método de Conociendo; recibe el texto RV1909, el original con Strong, el género, el atributo y los paralelos del pasaje abierto.
- **Buscar en la Biblia** (`buscar.tsx`): palabras o «frase exacta» en toda la RV1909, sin distinguir tildes, con filtro AT/NT.
- **Comparar versiones** (`comparar/[cita].tsx`): 12 versiones de dominio público (RV1909, RV1862, VM, SSE, hebreo, griego bizantino, TR, Peshitta, KJV, ASV, DRC, Vulgata); en pantallas anchas, lado a lado.
- **Explorador de temas** (`temas/`): diccionarios temáticos (Easton, Smith, Fausset, Hastings, Hawker, Nave, Torrey, Hitchcock) con sus citas tocables.
- **Planes de lectura** (`planes/`): Biblia en un año, NT en 90 días, Evangelios en 30 días, Salmos y Proverbios en un mes, Fiestas santas; avance guardado.
- **Notas y resaltados** (`notas.tsx`, `services/marcas.ts`): cinco colores y nota por versículo, guardados en el teléfono.
- **Estudio de palabra** (`palabra/[strong].tsx`): gráfico de cómo la traduce la RV1909 y ejemplos de uso en la Biblia (`app/estudio/concordancia-{h,g}.json`, generados con `scripts/concordancia.py`).

## Análisis (minería de texto)

Pestaña **Análisis**, con el marco «Arquitecturas de atención y Transformers» (Gómez, 2026), sobre un capítulo o un libro en **español (RV1909) y en el original** (hebreo o griego por lema): nube de palabras, barras de frecuencia o TF-IDF, n-gramas, red de co-ocurrencia, temas con LDA y, con Gemini, mapa de embeddings (t-SNE), clusters semánticos (estilo BERTopic) y mapa de atención. Cada análisis aparece solo si es coherente con el texto (mínimos de documentos, co-ocurrencias repetidas, atención por versículo).

Motor: `src/data/mineria-core.ts` (funciones puras). La app web del sitio usa el mismo motor: `node scripts/mineria_web.mjs` genera `app/mineria-core.js`. Embeddings: `EXPO_PUBLIC_GEMINI_EMBED` (por defecto `gemini-embedding-001`).

## Estructura

```
movil/
├── src/app/                 # Rutas (Expo Router)
│   ├── _layout.tsx          # fuentes, tema, sesión y stack
│   ├── (tabs)/              # Inicio, Estudiar, Análisis, Herramientas, Ajustes (+ Guardados) y barra inferior
│   ├── pasaje/[cita].tsx    # tarea principal: texto, original, 4 lecturas, paralelos
│   ├── palabra/[strong].tsx # ficha de la palabra (hoja inferior)
│   ├── asistente.tsx · buscar.tsx · notas.tsx · comparar/ · temas/ · planes/  # herramientas
│   ├── cuenta.tsx           # entrar, crear cuenta, eliminar cuenta
│   └── onboarding.tsx
├── src/components/          # Boton, Campo, Chip, Tarjeta, Estados, Pantalla, Icono, BarraPestanas
├── src/theme/tokens.ts      # colores (3 modos), tipografía, espaciado, radios (Fase 4)
├── src/data/                # libros y citas, lectura de datos con copia sin conexión, estudio, morfología
├── src/services/            # Supabase, sesión, recientes y guardados
├── servidor/              # Worker de Cloudflare para el asistente (guarda la clave de Claude)
├── supabase/schema.sql
├── assets/                  # ícono, splash, onboarding, estados vacíos, escenas (ver assets/README.md)
├── docs/                    # Fases 2, 4 y 5, prototipo navegable y capturas
└── tools/generar-assets.js  # regenera los assets
```

## Cómo funciona por dentro

- **Datos:** `src/data/fuente.ts` lee los JSON del sitio (`BASE`). La primera vez los descarga y los guarda en el teléfono; después los usa de inmediato y los actualiza en segundo plano. Si el sitio cambia de dominio, se cambia solo `BASE` (o la variable `EXPO_PUBLIC_YADA_BASE`).
- **Estudio:** `src/data/estudio.ts` es la misma lógica de la app web (palabras clave por frecuencia, atributo de Dios por números Strong, género literario por libro y tramo, fórmulas y merismos, paralelos del Treasury of Scripture Knowledge, resúmenes por capítulo).
- **Diseño:** cambiar un color o un tamaño es cambiar `tokens.ts`. Los tres modos tienen su escena de fondo (`assets/escena_*.jpg`).

## Comprobaciones

```bash
npm run typecheck                                  # TypeScript estricto, sin errores
npx expo export --platform ios --platform android  # empaqueta la app
```

## Publicar en las tiendas (EAS)

```bash
npx eas-cli@latest login
npx eas-cli@latest build --platform all   # compila en la nube (sin Xcode ni Android Studio)
npx eas-cli@latest submit --platform all  # sube a App Store Connect y Google Play
```

Identificadores: `cl.yada.lector` (iOS y Android). Antes de publicar: cuentas de desarrollador de Apple y Google, política de privacidad en el sitio y capturas (las de `docs/pantallas/` sirven de base).

## Backlog versión 2

Hebreo y griego completos con transliteración en todas las versiones · resúmenes por capítulo para toda la Biblia · versiones con derechos vía API.Bible · más diccionarios en la ficha (BDB, Benner, Thayer, que ya están en la app web) · compartir versículo como imagen · audio narrado · notas propias en cada estudio guardado.

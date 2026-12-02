# Assets de la app móvil Conociendo · Lector

Todas las imágenes comparten un solo estilo: vector plano sobre la noche estrellada de la app (fondo `#0b1024`, acento dorado `#e9c37a`, luna llena sobre montes con pinos), sin texto salvo el logo. Las tres escenas de fondo son las mismas de la app web.

Se generan con `tools/generar-assets.js` (Playwright + fuentes de @fontsource). Si prefieres un generador de imágenes externo, cada fila trae su prompt.

| Archivo | Tamaño | Dónde se usa | Prompt equivalente |
| --- | --- | --- | --- |
| `icon.png` | 1024×1024 | Ícono iOS y web (`app.json` → `icon`) | App icon for Conociendo, a Bible study mobile app, single bold symbol: a full golden moon over layered night mountains with pine trees, deep navy #0b1024 background with stars, flat vector style, no text, centered, high contrast, recognizable at 60px |
| `icon_adaptive_fg.png` | 1024×1024, transparente | Android, primer plano del ícono adaptativo | Same symbol on transparent background, inside the 66% safe zone |
| `icon_adaptive_bg.png` | 1024×1024 | Android, fondo del ícono adaptativo | Deep navy night gradient with small stars, no symbol |
| `splash_icon.png` | 800×800, transparente | Splash (`expo-splash-screen`), sobre fondo `#0b1024` | Same symbol, transparent |
| `splash.jpg` | 1284×2778 | Fondo de splash para tiendas y materiales | Minimal splash background, navy night gradient, soft golden radial glow, stars, no text, vertical 9:19.5 |
| `logo.png` / `logo_white.png` | 1200×400, transparente | Encabezados y materiales (tinta oscura / blanca) | Wordmark «Conociendo» in Instrument Serif with the Hebrew יָדַע in gold |
| `onboarding_1.png` | 1024×1024 | Onboarding 1: «Escribe la cita» | Mobile app onboarding illustration: a phone with a golden search field and four colored study tiles (blue, gold, violet, teal), moon in the corner, flat vector, navy night background, no text, square |
| `onboarding_2.png` | 1024×1024 | Onboarding 2: «Toca la palabra» | Flat vector: a Hebrew word highlighted under a golden magnifying glass, with a definition card below, navy night background, square |
| `onboarding_3.png` | 1024×1024 | Onboarding 3: «Cuatro miradas y paralelos» | Flat vector: a glowing moon in the center connected by dotted lines to four colored tiles (history, philology, theology, literature), navy night, square |
| `empty_guardados.png` | 600×600 | Guardados sin estudios | Flat vector golden bookmark with a star, navy night, subtle |
| `empty_busqueda.png` | 600×600 | Búsqueda sin resultado / cita inválida | Flat vector golden magnifying glass with a question mark, navy night |
| `empty_sin_conexion.png` | 600×600 | Pantalla sin conexión | Flat vector wifi waves crossed by a terracotta line, golden dot, navy night |
| `escena_noche.jpg` | 1170×2025 | Fondo del modo Noche | Starry night, golden full moon, misty mountains with pines, lake reflection |
| `escena_claro.jpg` | 1170×2025 | Fondo del modo Claro | Bright morning sky, rising sun, clouds, birds, green hills and lake |
| `escena_medio.jpg` | 1170×2025 | Fondo del modo Medio | Golden-hour desert, low sun, rocky mountains, dunes and palms |

Reglas de coherencia: un solo estilo (vector plano), los colores de los tokens (`src/theme/tokens.ts`) y nombres en minúsculas.

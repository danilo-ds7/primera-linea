# Fase 4 · Sistema de diseño

Todo vive en [`src/theme/tokens.ts`](../src/theme/tokens.ts). Ninguna pantalla escribe colores ni tamaños a mano.

## 4.1 Paleta por modo

| Token | Noche | Claro | Medio | Uso |
| --- | --- | --- | --- | --- |
| `fondo` | `#0b1024` | `#f6f7fa` | `#e8e3d8` | Fondo de pantalla |
| `superficie` | `#151b36` | `#ffffff` | `#f3efe6` | Hojas y tarjetas sólidas |
| `vidrio` | navy 62 % | blanco 78 % | papel 80 % | Tarjetas sobre la escena (con desenfoque en iOS) |
| `tinta` | `#f1eee6` | `#131a2c` | `#2b2a2a` | Texto principal |
| `tinta2` | `#c2c5d6` | `#4b5470` | `#4f4a42` | Texto secundario |
| `tinta3` | `#9298b3` | `#5b6376` | `#625c52` | Notas y fuentes |
| `acento` | dorado `#e9c37a` | tejélet `#2350b8` | terracota `#9a4a22` | Botón primario, pestaña activa, enlaces |
| `degradado` | `#f3d69c → #d7a85a` | `#3d74e6 → #2350b8` | `#c2693a → #9a4a22` | Botón primario |
| Lecturas | azul, dorado, violeta, verde | mismos tonos más oscuros | mismos tonos terrosos | Histórica, filológica, teológica, literaria |

Escala del acento tejélet (50 a 900): `#eef3fd` `#dbe5fb` `#b8cbf6` `#8fa9f2` `#5f83e4` `#2350b8` `#1f4290` `#1a3672` `#152a57` `#0f1c3a`. Semánticos fijos: éxito `#22c55e`, aviso `#f59e0b`, error `#ef4444`, info `#3b82f6`.

Regla 60-30-10: 60 % escena y fondo, 30 % tinta y tarjetas, 10 % acento solo en lo que se toca o está activo. Las cuatro lecturas se distinguen también por su nombre, nunca solo por color.

### Contraste verificado (WCAG AA ≥ 4,5:1)

| Par | Noche | Claro | Medio |
| --- | --- | --- | --- |
| tinta / fondo | 16,3 | 16,2 | 11,2 |
| tinta2 / fondo | 11,0 | 7,0 | 6,9 |
| tinta3 / fondo | 6,6 | 5,6 | 5,2 |
| acento / fondo | 11,3 | 6,7 | 4,9 |
| texto del botón / acento | 10,9 | 7,2 | 6,2 |

## 4.2 Tipografía

Instrument Serif para títulos y citas, Plus Jakarta Sans para el cuerpo, Noto Serif Hebrew para el hebreo y GFS Didot para el griego. El tamaño sigue la letra del sistema hasta 130 %.

| Estilo | Tamaño / interlínea | Uso |
| --- | --- | --- |
| `display` | 52 / 54 serif | «Conociendo», cita del pasaje |
| `titulo1` | 34 / 38 serif | Título de pantalla |
| `titulo2` | 26 / 31 serif | Sección |
| `cita` | 22 / 30 serif | Texto bíblico |
| `titular` | 17 / 22 sans 600 | Títulos de tarjeta |
| `cuerpo` | 16 / 24 sans | Texto |
| `etiqueta` | 13 / 18 sans 500 | Etiquetas y notas |
| `sobretitulo` | 11 / 14 sans 700, mayúsculas, 1,3 de espaciado | Encabezados pequeños |
| `hebreo` | 28 / 46 | Original hebreo |
| `griego` | 24 / 36 | Original griego |

## 4.3 Espaciado, forma y elevación

Grilla de 4 pt (4, 8, 12, 16, 24, 32); márgenes laterales de 16 pt; radios de 12 (botones), 18 (tarjetas), 24 (hojas) y 999 (pastillas). Elevación con sombra suave en Claro y Medio, y borde sutil con sombra profunda en Noche.

## 4.4 Componentes y estados

| Componente | Archivo | Estados |
| --- | --- | --- |
| Botón primario (degradado, 52 pt) | `components/ui/Boton.tsx` | normal, presionado (escala 0,97 + vibración), deshabilitado (50 %), cargando |
| Botón secundario, de texto e ícono | `Boton.tsx` | ídem; ícono de 48 pt de zona táctil |
| Campo de texto | `Campo.tsx` | normal, foco (borde de 2 pt del acento), error (borde y mensaje rojo) |
| Tarjeta de vidrio o sólida | `Tarjeta.tsx` | con color de lectura en el borde superior |
| Pastilla (chip) | `Chip.tsx` | normal, activa, presionada; versión llena de 44 pt para pestañas |
| Barra inferior | `BarraPestanas.tsx` | 4 destinos, activo en el acento con fondo suave |
| Estado vacío, esqueleto, aviso sin conexión | `Estados.tsx` | animación de esqueleto de 700 ms |
| Hoja inferior | ruta `palabra/[strong]` (`formSheet`) | arrastre, 60 % y 100 % |

## 4.5 Íconos y movimiento

Un solo set de trazo (estilo Lucide, 24 pt, trazo 1,8) en `Icono.tsx`. Transiciones de 200 a 280 ms; las lecturas cambian con fundido y desplazamiento de 8 pt; las pantallas entran deslizando.

## 4.6 Accesibilidad

Etiquetas y roles en todos los controles, zonas táctiles de 44 pt o más, `accessibilityLiveRegion` en avisos y errores, contraste AA en los tres modos y letra escalable hasta 130 %.

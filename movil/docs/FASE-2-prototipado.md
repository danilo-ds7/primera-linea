# Fase 2 · Prototipado UX

La Fase 1 (4 W, empatía, viaje del usuario, matriz impacto × esfuerzo, historias y pitch) está en el documento «Diseño app Conociendo · Lector — Bloque 1 Descubrir». Esta fase lleva esas historias a pantallas.

## 2.1 Arquitectura de la información

```mermaid
graph TD
  A[Onboarding · 3 pasos] --> T((Barra inferior))
  T --> I[Inicio]
  T --> E[Estudiar]
  T --> G[Guardados]
  T --> J[Ajustes]
  I -->|Versículo del día · Continuar · Recientes| P[Pasaje]
  E -->|Cita escrita · Libro y capítulo| P
  G -->|Estudio guardado| P
  P -->|Toca una palabra del original| W[Ficha de la palabra · hoja]
  W -->|Raíz| W
  P -->|Paralelo · Versículo del capítulo · Anterior/Siguiente| P
  J -->|Crear cuenta o entrar| C[Cuenta · modal]
  G -->|Crear cuenta| C
```

Patrón de navegación: **barra inferior** con 4 destinos (Inicio, Estudiar, Guardados, Ajustes) al alcance del pulgar; **stack** para el pasaje (con «volver» siempre visible); **hoja inferior** para la ficha de la palabra (acción corta, no saca del pasaje); **modal** para la cuenta. Nunca más de 3 niveles: Barra → Pasaje → Palabra.

Flujos críticos:

1. **Onboarding:** Bienvenida 1 → Siguiente → 2 → Siguiente → 3 → Comenzar → Inicio (o «Saltar» desde cualquier paso).
2. **Tarea principal (happy path):** Estudiar → escribe «Lv 23:4» → Estudiar → Pasaje → Hebreo → toca מוֹעֲדֵי → Ficha de la palabra → cerrar → pestaña Teológico → paralelo Éxodo 23:14 → Pasaje del paralelo.
3. **Recuperación de error:** cita no reconocida → estado «No reconozco esa cita» con ejemplos → corrige y estudia. Sin conexión y sin copia → estado «Sin conexión» con «Reintentar»; lo ya abierto sigue disponible.

## 2.2 Sketch (baja fidelidad)

| Pantalla | De arriba hacia abajo | Acción principal |
| --- | --- | --- |
| Onboarding | Logo y «Saltar» · ilustración · título y beneficio · puntos · botón | Siguiente / Comenzar |
| Inicio | Saludo y buscar · portada Conociendo · versículo del día · 4 accesos · continuar estudio · recientes | Estudiar el versículo del día |
| Estudiar | Pregunta · buscador · botón · ejemplos · libro y capítulo · recientes | Estudiar la cita |
| Pasaje | Volver, guardar, compartir · cita grande · Español/Original y anterior/siguiente · texto · cuatro miradas · lectura · paralelos | Tocar palabra o lectura |
| Palabra | Cerrar · lema grande y número · forma · cómo traduce RV · origen y raíz · diccionario en pestañas | Ver la raíz |
| Guardados | Título · invitación a cuenta o estado de sincronización · lista | Abrir un estudio |
| Ajustes | Modos con su escena · cuenta · copia sin conexión · acerca de | Cambiar de modo |
| Cuenta | Título y cerrar · Entrar/Crear · correo · contraseña · botón · Google / Apple | Entrar |

## 2.3 Wireframes (fidelidad media) con estados

```
INICIO                              PASAJE                              PALABRA (hoja)
┌──────────────────────────────┐    ┌──────────────────────────────┐    ┌──────────────────────────────┐
│ Buenas noches          (🔍)  │    │ (←)                (🔖)(⇪)  │    │ FICHA DE LA PALABRA     (✕) │
│                              │    │ LEVÍTICO · CAP. 23           │    │ ┌──────────────────────────┐ │
│            Conociendo              │    │ Levítico 23:4                │    │ │ מוֹעֵד   môwʻêd           │ │
│            יָדַע              │    │ Ley narrativa · RV1909       │    │ │          [H4150][223 v.] │ │
│ Conociendo al Dios de la B.  │    │ [Español][Hebreo]    (←)(→)  │    │ └──────────────────────────┘ │
│ ┌──────────────────────────┐ │    │ ┌──────────────────────────┐ │    │ FORMA GRAMATICAL             │
│ │ VERSÍCULO DEL DÍA  3 nov │ │    │ │ texto del versículo      │ │    │ Sustantivo, masc. plural…    │
│ │ «texto…»                 │ │    │ │ o palabras tocables      │ │    │ CÓMO LA TRADUCE REINA-VALERA │
│ │ cita · RV1909            │ │    │ │ Leer todo el capítulo    │ │    │ [reunión·124][fiestas·14]…   │
│ │ [ Estudiar ] (🔖) (⇪)    │ │    │ └──────────────────────────┘ │    │ ORIGEN                       │
│ └──────────────────────────┘ │    │ Cuatro miradas               │    │ [ yâʻad · H3259 ]            │
│ (🔍)   (🔖)   (📖)   (🌐)    │    │ [Hist][Filo][Teo][Lit]       │    │ DICCIONARIO DE STRONG        │
│ ┌ Continuar estudio      › ┐ │    │ ┌─ lectura elegida ────────┐ │    │ [Español][Inglés][Derivación]│
│ Estudiados hace poco [chips] │    │ │ …                        │ │    │ ┌ definición ──────────────┐ │
├──────────────────────────────┤    │ └──────────────────────────┘ │    │ └──────────────────────────┘ │
│ ⌂ Inicio  ▦ Estudiar  🔖  ⚙  │    │ Pasajes paralelos (tarjetas) │    │                              │
└──────────────────────────────┘    └──────────────────────────────┘    └──────────────────────────────┘
```

| Pantalla | Carga | Vacío | Error | Éxito |
| --- | --- | --- | --- | --- |
| Inicio | Esqueleto en el versículo del día | Sin recientes: se ocultan esas secciones | Sin conexión: aviso fijo y texto de respaldo | Versículo y accesos |
| Estudiar | Esqueleto al cargar capítulos | — | «No reconozco esa cita» con ejemplos | Abre el pasaje |
| Pasaje | Tarjeta con esqueleto «Preparando el estudio…» | Sin original / sin paralelos: mensaje | «Sin conexión» con Reintentar · «No encontré ese pasaje» | Texto, lecturas y paralelos |
| Palabra | Esqueleto | — | «Sin conexión» · «Sin ficha» | Ficha completa |
| Guardados | — | «Aún no guardas estudios» + Buscar un pasaje | Error de sincronización en rojo | Lista |
| Cuenta | Botón con indicador | — | Mensajes en español (contraseña, correo, red) | Vuelve sincronizado |

## 2.4 Mockup (alta fidelidad)

El mockup navegable está en [`prototipo.html`](prototipo.html): una pantalla por marco de 390×844 con las capturas reales de la app (versión web de la misma base de código), los tres modos y los flujos enlazados. Las capturas están en `docs/pantallas/`.

## 2.5 Validación: cada historia tiene pantalla y flujo

| Historia | Pantalla y flujo que la cumple |
| --- | --- |
| 1. Escribir una cita y verla al instante | Estudiar → buscador (acepta «Lv 23:4», «Levítico 23», «Juan 1») → Pasaje |
| 2. RVR1909 y el original en paralelo | Pasaje → selector Español / Hebreo o Griego |
| 3. Tocar una palabra y ver su ficha | Pasaje → Hebreo → palabra → Palabra (hoja) |
| 4. Cuatro lecturas con su fuente | Pasaje → pestañas Histórico, Filológico, Teológico, Literario (cada una cita su fuente) |
| 5. Pasajes paralelos | Pasaje → Pasajes paralelos → tarjeta → Pasaje del paralelo |
| 6. Sin señal | Copia en el teléfono + aviso «Sin conexión» en Inicio, Estudiar y Pasaje |
| 7. Modos Noche, Claro y Medio | Ajustes → Modo de lectura |
| 8. Cuenta para guardar y ver en otro equipo | Guardados / Ajustes → Cuenta → sincronización de Guardados; eliminar cuenta en Mi cuenta |

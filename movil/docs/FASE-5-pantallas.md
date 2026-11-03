# Fase 5 · Pantallas y navegación

Tipo de app: Educación. Barra inferior: Inicio · Estudiar · Guardados · Ajustes.

| Pantalla | Ruta (Expo Router) | Propósito | Componentes | Datos | Acciones | Navega a |
| --- | --- | --- | --- | --- | --- | --- |
| Splash | `app.json` (expo-splash-screen) | Cargar fuentes y modo | Marca luna y montes sobre `#0b1024` | — | — | Onboarding o Inicio |
| Onboarding | `src/app/onboarding.tsx` | Mostrar los 3 beneficios | Ilustraciones, títulos, puntos, Saltar, Siguiente | `onboarding_1..3.png` | Siguiente, Saltar, Comenzar | Inicio |
| Inicio | `src/app/(tabs)/index.tsx` | Tarea principal a un toque | Portada, tarjeta del versículo del día, 4 accesos, continuar, recientes | Versículo del día (RV1909), recientes | Estudiar, guardar, compartir, accesos | Pasaje, Estudiar, Guardados, sitio |
| Estudiar | `src/app/(tabs)/estudiar.tsx` | Elegir el pasaje | Buscador, ejemplos, libro y capítulo, recientes | Índice de capítulos | Estudiar cita, elegir capítulo | Pasaje |
| Pasaje | `src/app/pasaje/[cita].tsx` | Estudio completo | Texto, original tocable, cuatro lecturas, paralelos | Biblia, morfología, Strong, estudios, paralelos, resúmenes | Cambiar idioma, anterior/siguiente, guardar, compartir, lectura, palabra, paralelo | Palabra, otro Pasaje |
| Palabra | `src/app/palabra/[strong].tsx` | Ficha de una palabra | Lema, número, forma, traducciones RV, origen, diccionario en pestañas | Léxico Strong (inglés y español), conteos | Ver raíz, cambiar diccionario, cerrar | Palabra de la raíz |
| Guardados | `src/app/(tabs)/guardados.tsx` | Volver a lo estudiado | Lista, invitación a cuenta, estado vacío | Guardados locales y de la cuenta | Abrir, quitar (con confirmación), sincronizar | Pasaje, Cuenta |
| Ajustes | `src/app/(tabs)/ajustes.tsx` | Personalizar | Modos con escena, cuenta, copia sin conexión, acerca de | Modo, sesión, tamaño de copia | Cambiar modo, borrar copia (con confirmación), abrir sitio | Cuenta, Onboarding |
| Cuenta | `src/app/cuenta.tsx` | Entrar o crear cuenta | Pestañas, campos, Google, Apple (iOS) | Supabase Auth | Entrar, crear, recuperar, cerrar sesión, eliminar cuenta (con confirmación) | Volver |
| No encontrada | `src/app/+not-found.tsx` | Ruta inexistente | Estado vacío | — | Ir al inicio | Inicio |

Pantallas de sistema: el aviso «Sin conexión» aparece en Inicio, Estudiar y Pasaje; el error sin copia guardada tiene su propio estado con «Reintentar». La app no pide permisos de cámara, ubicación ni notificaciones.

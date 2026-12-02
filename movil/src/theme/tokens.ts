// Sistema de diseño de Conociendo · Lector (Fase 4). Ninguna pantalla escribe colores ni tamaños a mano: todo sale de aquí.

export type Modo = 'noche' | 'claro' | 'medio';

export type Paleta = {
  fondo: string; // fondo de la pantalla
  superficie: string; // tarjetas sólidas (hojas, listas)
  vidrio: string; // tarjetas de vidrio sobre la escena
  tinta: string; // texto principal
  tinta2: string; // texto secundario
  tinta3: string; // texto terciario / notas
  linea: string; // bordes y divisores
  acento: string; // botones primarios, pestaña activa, enlaces
  acentoTinta: string; // texto sobre el acento
  acentoSuave: string; // fondos de chips y selección
  degradado: [string, string]; // botón primario
  resaltado: string; // palabra marcada en el original
  original: string; // color del texto hebreo o griego
  barra: string; // tab bar inferior
  desenfoque: 'dark' | 'light'; // tinte del vidrio
  estadoBarra: 'light' | 'dark'; // iconos de la barra de estado
  // Colores de las cuatro lecturas (misma luminosidad, se distinguen también por nombre)
  historico: string;
  filologico: string;
  teologico: string;
  literario: string;
};

// Escala del acento tejélet (50 a 900)
export const tejelet = {
  50: '#eef3fd',
  100: '#dbe5fb',
  200: '#b8cbf6',
  300: '#8fa9f2',
  400: '#5f83e4',
  500: '#2350b8',
  600: '#1f4290',
  700: '#1a3672',
  800: '#152a57',
  900: '#0f1c3a',
} as const;

// Escala del dorado (acento del modo Noche)
export const oro = {
  100: '#fbf1dc',
  300: '#f3d69c',
  500: '#e9c37a',
  700: '#a8771f',
  900: '#5b3f0d',
} as const;

export const paletas: Record<Modo, Paleta> = {
  noche: {
    fondo: '#0b1024',
    superficie: '#151b36',
    vidrio: 'rgba(21,27,56,0.62)',
    tinta: '#f1eee6',
    tinta2: '#c2c5d6',
    tinta3: '#9298b3',
    linea: 'rgba(255,255,255,0.12)',
    acento: oro[500],
    acentoTinta: '#1a1406',
    acentoSuave: 'rgba(233,195,122,0.16)',
    degradado: [oro[300], '#d7a85a'],
    resaltado: 'rgba(233,195,122,0.24)',
    original: oro[300],
    barra: 'rgba(11,16,36,0.72)',
    desenfoque: 'dark',
    estadoBarra: 'light',
    historico: tejelet[300],
    filologico: oro[500],
    teologico: '#b49be6',
    literario: '#6cc4ae',
  },
  claro: {
    fondo: '#f6f7fa',
    superficie: '#ffffff',
    vidrio: 'rgba(255,255,255,0.78)',
    tinta: '#131a2c',
    tinta2: '#4b5470',
    tinta3: '#5b6376',
    linea: '#e2e6ee',
    acento: tejelet[500],
    acentoTinta: '#ffffff',
    acentoSuave: tejelet[50],
    degradado: ['#3d74e6', tejelet[500]],
    resaltado: '#f6e7c4',
    original: '#131a2c',
    barra: 'rgba(255,255,255,0.82)',
    desenfoque: 'light',
    estadoBarra: 'dark',
    historico: tejelet[500],
    filologico: oro[700],
    teologico: '#7a3e9d',
    literario: '#2f7d73',
  },
  medio: {
    fondo: '#e8e3d8',
    superficie: '#f3efe6',
    vidrio: 'rgba(246,241,231,0.8)',
    tinta: '#2b2a2a',
    tinta2: '#4f4a42',
    tinta3: '#625c52',
    linea: '#d5cdbf',
    acento: '#9a4a22',
    acentoTinta: '#ffffff',
    acentoSuave: '#f1e2d6',
    degradado: ['#c2693a', '#9a4a22'],
    resaltado: '#f0d9b6',
    original: '#2b2a2a',
    barra: 'rgba(243,239,230,0.86)',
    desenfoque: 'light',
    estadoBarra: 'dark',
    historico: '#2a4f9e',
    filologico: '#8c6216',
    teologico: '#6e3a8c',
    literario: '#2c6f66',
  },
};

// Semánticos (iguales en los tres modos)
export const semanticos = { exito: '#22c55e', aviso: '#f59e0b', error: '#ef4444', info: '#3b82f6' } as const;

export const fuentes = {
  serif: 'InstrumentSerif_400Regular',
  serifItalica: 'InstrumentSerif_400Regular_Italic',
  sans: 'PlusJakartaSans_400Regular',
  sansMedia: 'PlusJakartaSans_500Medium',
  sansSemi: 'PlusJakartaSans_600SemiBold',
  sansBold: 'PlusJakartaSans_700Bold',
  hebreo: 'NotoSerifHebrew_400Regular',
  hebreoSemi: 'NotoSerifHebrew_600SemiBold',
  griego: 'GFSDidot_400Regular',
} as const;

// Escala tipográfica móvil (pt). Los títulos van en serif, el cuerpo en sans.
export const tipo = {
  display: { fontFamily: fuentes.serif, fontSize: 52, lineHeight: 54 },
  titulo1: { fontFamily: fuentes.serif, fontSize: 34, lineHeight: 38 },
  titulo2: { fontFamily: fuentes.serif, fontSize: 26, lineHeight: 31 },
  cita: { fontFamily: fuentes.serif, fontSize: 22, lineHeight: 30 },
  titular: { fontFamily: fuentes.sansSemi, fontSize: 17, lineHeight: 22 },
  cuerpo: { fontFamily: fuentes.sans, fontSize: 16, lineHeight: 24 },
  cuerpoChico: { fontFamily: fuentes.sans, fontSize: 14, lineHeight: 20 },
  etiqueta: { fontFamily: fuentes.sansMedia, fontSize: 13, lineHeight: 18 },
  sobretitulo: { fontFamily: fuentes.sansBold, fontSize: 11, lineHeight: 14, letterSpacing: 1.3, textTransform: 'uppercase' as const },
  hebreo: { fontFamily: fuentes.hebreo, fontSize: 28, lineHeight: 46 },
  griego: { fontFamily: fuentes.griego, fontSize: 24, lineHeight: 36 },
} as const;

// Grilla de 4 pt
export const espacio = { xs: 4, s: 8, m: 12, l: 16, xl: 24, xxl: 32 } as const;
export const margen = 16;
export const radio = { boton: 12, tarjeta: 18, hoja: 24, pastilla: 999 } as const;
export const toque = 44; // zona táctil mínima
export const alturaBoton = 52;

export const sombra = {
  claro: { shadowColor: '#10162b', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 3 },
  oscuro: { shadowColor: '#000000', shadowOpacity: 0.35, shadowRadius: 20, shadowOffset: { width: 0, height: 10 }, elevation: 6 },
} as const;

export const movimiento = { rapido: 200, normal: 280 } as const;

export const escenas = {
  noche: require('../../assets/escena_noche.jpg'),
  claro: require('../../assets/escena_claro.jpg'),
  medio: require('../../assets/escena_medio.jpg'),
} as const;

export const nombresModo: Record<Modo, { nombre: string; descripcion: string }> = {
  noche: { nombre: 'Noche', descripcion: 'Cielo estrellado y luna dorada' },
  claro: { nombre: 'Claro', descripcion: 'Mañana luminosa' },
  medio: { nombre: 'Medio', descripcion: 'Atardecer en el desierto' },
};

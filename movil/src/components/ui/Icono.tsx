// Set único de íconos de trazo (estilo Lucide, 24 pt, trazo 1,8), los mismos de la app web.
import Svg, { Circle, Path, Rect } from 'react-native-svg';

export type NombreIcono =
  | 'inicio' | 'buscar' | 'libro' | 'marcador' | 'marcadorLleno' | 'ajustes' | 'flechaIzq' | 'flechaDer' | 'cerrar'
  | 'compartir' | 'reloj' | 'letra' | 'cruz' | 'lineas' | 'enlace' | 'columnas' | 'luna' | 'sol' | 'medio'
  | 'usuario' | 'nube' | 'chevron' | 'ok' | 'basura' | 'sitio' | 'cuatro'
  | 'chispa' | 'lapiz' | 'calendario' | 'temas' | 'herramientas' | 'enviar' | 'resaltar' | 'mineria';

export function Icono({ nombre, tam = 24, color, grosor = 1.8 }: { nombre: NombreIcono; tam?: number; color: string; grosor?: number }) {
  const p = { stroke: color, strokeWidth: grosor, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
  return (
    <Svg width={tam} height={tam} viewBox="0 0 24 24" accessibilityElementsHidden importantForAccessibility="no">
      {nombre === 'inicio' && <Path {...p} d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" />}
      {nombre === 'buscar' && (<><Circle {...p} cx={11} cy={11} r={7} /><Path {...p} d="M20 20l-3.5-3.5" /></>)}
      {nombre === 'libro' && <Path {...p} d="M2 5h7a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H2zM22 5h-7a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h8z" />}
      {nombre === 'marcador' && <Path {...p} d="M6 3h12v18l-6-4-6 4z" />}
      {nombre === 'marcadorLleno' && <Path {...p} fill={color} d="M6 3h12v18l-6-4-6 4z" />}
      {nombre === 'ajustes' && (<><Circle {...p} cx={12} cy={12} r={3} /><Path {...p} d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" /></>)}
      {nombre === 'flechaIzq' && <Path {...p} d="M19 12H5M11 6l-6 6 6 6" />}
      {nombre === 'flechaDer' && <Path {...p} d="M5 12h14M13 6l6 6-6 6" />}
      {nombre === 'cerrar' && <Path {...p} d="M6 6l12 12M18 6L6 18" />}
      {nombre === 'compartir' && (<><Path {...p} d="M12 3v13M7 8l5-5 5 5" /><Path {...p} d="M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" /></>)}
      {nombre === 'reloj' && (<><Circle {...p} cx={12} cy={12} r={8.5} /><Path {...p} d="M12 7.5V12l3 2" /></>)}
      {nombre === 'letra' && <Path {...p} d="M5 19L10 5l5 14M7 14h6M17 9h3M18.5 7.5v9" />}
      {nombre === 'cruz' && <Path {...p} d="M12 3v18M6 8h12" />}
      {nombre === 'lineas' && <Path {...p} d="M5 6h14M5 10h10M5 14h14M5 18h8" />}
      {nombre === 'enlace' && (<><Path {...p} d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><Path {...p} d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></>)}
      {nombre === 'columnas' && (<><Rect {...p} x={3} y={4} width={7} height={16} rx={2} /><Rect {...p} x={14} y={4} width={7} height={16} rx={2} /></>)}
      {nombre === 'luna' && <Path {...p} d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />}
      {nombre === 'sol' && (<><Circle {...p} cx={12} cy={12} r={4} /><Path {...p} d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>)}
      {nombre === 'medio' && (<><Circle {...p} cx={12} cy={12} r={8.5} /><Path fill={color} d="M12 3.5a8.5 8.5 0 0 1 0 17z" /></>)}
      {nombre === 'usuario' && (<><Circle {...p} cx={12} cy={8} r={4} /><Path {...p} d="M4 21a8 8 0 0 1 16 0" /></>)}
      {nombre === 'nube' && <Path {...p} d="M7 18a4 4 0 0 1-.5-8 6 6 0 0 1 11.6 1.5A3.5 3.5 0 0 1 17.5 18z" />}
      {nombre === 'chevron' && <Path {...p} d="M9 6l6 6-6 6" />}
      {nombre === 'ok' && <Path {...p} d="M5 12l5 5L20 7" />}
      {nombre === 'basura' && <Path {...p} d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />}
      {nombre === 'sitio' && (<><Circle {...p} cx={12} cy={12} r={9} /><Path {...p} d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></>)}
      {nombre === 'cuatro' && (<><Rect {...p} x={3} y={3} width={8} height={8} rx={2} /><Rect {...p} x={13} y={3} width={8} height={8} rx={2} /><Rect {...p} x={3} y={13} width={8} height={8} rx={2} /><Rect {...p} x={13} y={13} width={8} height={8} rx={2} /></>)}
      {nombre === 'chispa' && (<><Path {...p} d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z" /><Path {...p} d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z" /></>)}
      {nombre === 'lapiz' && <Path {...p} d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4" />}
      {nombre === 'calendario' && (<><Rect {...p} x={3} y={5} width={18} height={16} rx={2} /><Path {...p} d="M3 10h18M8 3v4M16 3v4M8 14h3M8 17h6" /></>)}
      {nombre === 'temas' && (<><Path {...p} d="M4 4h7l9 9-7 7-9-9z" /><Circle {...p} cx={8.5} cy={8.5} r={1.5} /></>)}
      {nombre === 'herramientas' && (<><Path {...p} d="M14.5 6.5a4 4 0 0 0 5 5L12 19a2.1 2.1 0 0 1-3-3z" /><Path {...p} d="M3 21l3-3M5 7l2-2 4 4-2 2z" /></>)}
      {nombre === 'mineria' && (<><Circle {...p} cx={6} cy={6} r={2.2} /><Circle {...p} cx={18} cy={7} r={2.2} /><Circle {...p} cx={12} cy={17} r={2.6} /><Path {...p} d="M8 7l7.8 0M7.2 7.8l3.7 7.2M16.9 9l-3.6 6" /></>)}
      {nombre === 'enviar' && <Path {...p} d="M4 12l16-8-6 16-2.5-6.5z" />}
      {nombre === 'resaltar' && (<><Path {...p} d="M9 15l-5 5h6l2-2M9 15l7-7 3 3-7 7z" /><Path {...p} d="M14 6l2-2 4 4-2 2" /></>)}
    </Svg>
  );
}

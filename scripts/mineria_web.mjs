// Genera app/mineria-core.js (app web del Lector) desde movil/src/data/mineria-core.ts (app móvil).
// Un solo motor de minería de texto para las dos apps. Volver a correrlo al cambiar mineria-core.ts:
//   node scripts/mineria_web.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const ts = createRequire(join(raiz, 'movil', 'package.json'))('typescript');
const fuente = readFileSync(join(raiz, 'movil/src/data/mineria-core.ts'), 'utf8');
const js = ts.transpileModule(fuente, { compilerOptions: { target: ts.ScriptTarget.ES2019, module: ts.ModuleKind.ESNext, removeComments: false } }).outputText;
const nombres = [...js.matchAll(/^export (?:function|const|let|class) (\w+)/gm)].map((m) => m[1]);
const cuerpo = js.replace(/^export \{\};?\s*$/gm, '').replace(/^export /gm, '');
const salida = `// GENERADO por scripts/mineria_web.mjs desde movil/src/data/mineria-core.ts. No editar a mano.
(function (g) {
${cuerpo}
g.MineriaCore = { ${nombres.join(', ')} };
})(typeof window !== 'undefined' ? window : globalThis);
`;
writeFileSync(join(raiz, 'app/mineria-core.js'), salida);
console.log('app/mineria-core.js:', nombres.length, 'funciones y constantes');

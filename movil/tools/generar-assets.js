// Genera los assets de la app móvil Conociendo · Lector (Fase 3) en el mismo estilo de las escenas de la app web.
const { chromium } = require('playwright');
const path = require('path');
const OUT = process.argv[2];
const FS = path.join(__dirname, '..', 'pdfbuild', 'node_modules', '@fontsource');
const fonts = ['instrument-serif/400.css', 'noto-serif-hebrew/400.css', 'noto-serif-hebrew/600.css', 'plus-jakarta-sans/600.css', 'plus-jakarta-sans/700.css']
  .map(f => `<link rel="stylesheet" href="file://${path.join(FS, f)}">`).join('');

const C = { bg: '#0b1024', bg2: '#151b36', gold: '#e9c37a', gold2: '#f3d69c', blue: '#8fa9f2', teo: '#b49be6', lit: '#6cc4ae', clay: '#e39a77', ink: '#f1eee6' };

// Montes y estrellas con la misma semilla que la app
function rndF(seed) { let s = seed; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }
function monte(rnd, W, H, y0, amp, f, ph, pinos) {
  let d = `M0 ${H} L0 ${y0}`;
  for (let x = 0; x <= W; x += W / 65) {
    const b = y0 + amp * Math.sin(x / f + ph) + amp * .4 * Math.sin(x / (f * .37) + ph * 2);
    if (pinos) { const h = (6 + rnd() * 13) * W / 390; d += ` L${x.toFixed(1)} ${b.toFixed(1)} L${(x + W / 130).toFixed(1)} ${(b - h).toFixed(1)} L${(x + W / 65).toFixed(1)} ${b.toFixed(1)}`; }
    else d += ` L${x.toFixed(1)} ${b.toFixed(1)}`;
  }
  return d + ` L${W} ${H} Z`;
}
function estrellas(rnd, n, W, H) { let d = ''; for (let i = 0; i < n; i++) d += `M${(rnd() * W).toFixed(1)} ${(rnd() * H).toFixed(1)}h.01`; return d; }

const defs = `
<linearGradient id="noche" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050918"/><stop offset=".55" stop-color="#121a3c"/><stop offset="1" stop-color="#2c3160"/></linearGradient>
<radialGradient id="halo" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe3a3" stop-opacity=".7"/><stop offset=".4" stop-color="#e9b96a" stop-opacity=".22"/><stop offset="1" stop-color="#e9b96a" stop-opacity="0"/></radialGradient>
<radialGradient id="luna" cx=".4" cy=".38" r=".65"><stop offset="0" stop-color="#fff6de"/><stop offset="1" stop-color="#f0c674"/></radialGradient>
<linearGradient id="oro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3d69c"/><stop offset="1" stop-color="#d7a85a"/></linearGradient>
<filter id="b8" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="8"/></filter>`;

// Marca: luna llena sobre montes con pinos (sin texto)
function marca(W, H, conFondo, escala = 1) {
  const r = rndF(5), cx = W / 2, cy = H * .42, R = W * .17 * escala;
  const m1 = monte(r, W, H, H * .66, H * .045, W * .18, 1.2, false);
  const m2 = monte(r, W, H, H * .72, H * .03, W * .14, 2.4, true);
  const m3 = monte(r, W, H, H * .8, H * .02, W * .1, .6, true);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${defs}</defs>
  ${conFondo ? `<rect width="${W}" height="${H}" fill="url(#noche)"/><path d="${estrellas(rndF(9), 40, W, H * .55)}" stroke="#fff" stroke-opacity=".6" stroke-width="${W / 180}" stroke-linecap="round"/>` : ''}
  <circle cx="${cx}" cy="${cy}" r="${R * 2.6}" fill="url(#halo)"/>
  <circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#luna)"/>
  <path d="${m1}" fill="#3a4078"/><path d="${m2}" fill="#232a58"/><path d="${m3}" fill="#121738"/></svg>`;
}

const page = (body, W, H, bg = 'transparent') => `<!doctype html><html><head><meta charset="utf-8">${fonts}<style>html,body{margin:0;background:${bg}}#c{width:${W}px;height:${H}px;position:relative;overflow:hidden}</style></head><body><div id="c">${body}</div></body></html>`;

// Ilustraciones de onboarding y estados vacíos: vector plano, fondo noche, acento dorado
function ilus(contenido, W = 1024) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${W}" viewBox="0 0 400 400"><defs>${defs}
  <linearGradient id="card" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d2550"/><stop offset="1" stop-color="#151b36"/></linearGradient></defs>
  <rect width="400" height="400" rx="0" fill="${C.bg}"/>
  <circle cx="200" cy="200" r="170" fill="url(#noche)" opacity=".9"/>
  <path d="${estrellas(rndF(21), 26, 400, 400)}" stroke="#fff" stroke-opacity=".5" stroke-width="2.2" stroke-linecap="round"/>
  ${contenido}</svg>`;
}
const ilus600 = (c) => ilus(c, 600);
const onb1 = ilus(`
  <rect x="120" y="70" width="160" height="270" rx="26" fill="url(#card)" stroke="#2f3a72" stroke-width="3"/>
  <rect x="136" y="96" width="128" height="34" rx="17" fill="#0b1024" stroke="${C.gold}" stroke-width="2.5"/>
  <circle cx="154" cy="113" r="7" fill="none" stroke="${C.gold}" stroke-width="2.5"/><path d="M159 118l6 6" stroke="${C.gold}" stroke-width="2.5" stroke-linecap="round"/>
  <rect x="172" y="108" width="62" height="10" rx="5" fill="${C.ink}" opacity=".85"/>
  <rect x="140" y="150" width="120" height="12" rx="6" fill="${C.ink}" opacity=".7"/><rect x="140" y="172" width="96" height="12" rx="6" fill="${C.ink}" opacity=".5"/>
  <rect x="140" y="204" width="56" height="56" rx="14" fill="${C.blue}" opacity=".9"/><rect x="204" y="204" width="56" height="56" rx="14" fill="${C.gold}" opacity=".95"/>
  <rect x="140" y="268" width="56" height="56" rx="14" fill="${C.teo}" opacity=".9"/><rect x="204" y="268" width="56" height="56" rx="14" fill="${C.lit}" opacity=".9"/>
  <circle cx="300" cy="96" r="22" fill="url(#luna)"/><circle cx="300" cy="96" r="60" fill="url(#halo)"/>`);
const onb2 = ilus(`
  <rect x="60" y="120" width="280" height="150" rx="28" fill="url(#card)" stroke="#2f3a72" stroke-width="3"/>
  <rect x="150" y="150" width="100" height="62" rx="14" fill="${C.gold}" opacity=".18"/>
  <text x="200" y="200" text-anchor="middle" font-family="Noto Serif Hebrew" font-weight="600" font-size="44" fill="${C.gold2}">מוֹעֵד</text>
  <path d="M150 220h100" stroke="${C.gold}" stroke-width="3" stroke-dasharray="4 6" stroke-linecap="round"/>
  <rect x="88" y="236" width="224" height="12" rx="6" fill="${C.ink}" opacity=".55"/>
  <circle cx="268" cy="118" r="44" fill="none" stroke="${C.gold}" stroke-width="10"/><circle cx="268" cy="118" r="44" fill="${C.gold}" opacity=".12"/>
  <path d="M300 150l40 40" stroke="${C.gold}" stroke-width="14" stroke-linecap="round"/>
  <rect x="96" y="292" width="208" height="54" rx="18" fill="#0b1024" stroke="${C.blue}" stroke-width="2.5"/>
  <rect x="112" y="306" width="60" height="10" rx="5" fill="${C.blue}"/><rect x="112" y="324" width="140" height="8" rx="4" fill="${C.ink}" opacity=".5"/>`);
const onb3 = ilus(`
  <circle cx="200" cy="200" r="34" fill="url(#luna)"/><circle cx="200" cy="200" r="80" fill="url(#halo)"/>
  <g stroke="#3a4680" stroke-width="3" stroke-dasharray="3 7" stroke-linecap="round"><path d="M200 166V112"/><path d="M234 200h54"/><path d="M200 234v54"/><path d="M166 200h-54"/></g>
  <rect x="164" y="64" width="72" height="56" rx="16" fill="${C.blue}"/><rect x="292" y="172" width="72" height="56" rx="16" fill="${C.gold}"/>
  <rect x="164" y="280" width="72" height="56" rx="16" fill="${C.teo}"/><rect x="36" y="172" width="72" height="56" rx="16" fill="${C.lit}"/>
  <circle cx="200" cy="92" r="11" fill="none" stroke="#0b1024" stroke-width="3.5"/><path d="M200 86v6l4 3" stroke="#0b1024" stroke-width="3" stroke-linecap="round" fill="none"/>
  <path d="M316 212l10-26 10 26M320 204h12" stroke="#0b1024" stroke-width="3.5" stroke-linecap="round" fill="none"/>
  <path d="M200 296v26M190 304h20" stroke="#0b1024" stroke-width="3.5" stroke-linecap="round"/>
  <path d="M56 190h32M56 200h24M56 210h32" stroke="#0b1024" stroke-width="3.5" stroke-linecap="round"/>`);
const emptyGuardados = ilus600(`
  <path d="M150 110h100v190l-50-34-50 34z" fill="url(#card)" stroke="${C.gold}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M200 160l9 18 20 3-14 14 3 20-18-9-18 9 3-20-14-14 20-3z" fill="${C.gold}" opacity=".9"/>`);
const emptyBusqueda = ilus600(`
  <circle cx="186" cy="180" r="62" fill="url(#card)" stroke="${C.gold}" stroke-width="8"/>
  <path d="M232 226l52 52" stroke="${C.gold}" stroke-width="16" stroke-linecap="round"/>
  <path d="M166 168q20-20 40 0" stroke="${C.ink}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/><circle cx="186" cy="200" r="4" fill="${C.ink}" opacity=".7"/>`);
const emptyRed = ilus600(`
  <path d="M110 190q90-80 180 0" stroke="#3a4680" stroke-width="12" fill="none" stroke-linecap="round"/>
  <path d="M140 222q60-50 120 0" stroke="#3a4680" stroke-width="12" fill="none" stroke-linecap="round"/>
  <circle cx="200" cy="262" r="14" fill="${C.gold}"/>
  <path d="M120 130l160 170" stroke="${C.clay}" stroke-width="12" stroke-linecap="round"/>`);

const logo = (color) => `<div style="width:1200px;height:400px;display:flex;align-items:center;justify-content:center;gap:40px;font-family:'Instrument Serif',serif;color:${color}">
  <span style="font-size:260px;line-height:1">Conociendo</span><span lang="he" style="font-family:'Noto Serif Hebrew',serif;font-size:120px;color:${color === '#ffffff' ? '#f3d69c' : '#a8771f'}">יָדַע</span></div>`;

(async () => {
  const b = await chromium.launch();
  async function shot(name, html, W, H, transparent = false) {
    const p = await b.newPage({ viewport: { width: W, height: H } });
    await p.setContent(page(html, W, H), { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150);
    await p.locator('#c').screenshot({ path: path.join(OUT, name), omitBackground: transparent }); await p.close();
  }
  await shot('icon.png', marca(1024, 1024, true), 1024, 1024);
  await shot('icon_adaptive_bg.png', `<svg width="1024" height="1024"><defs>${defs}</defs><rect width="1024" height="1024" fill="url(#noche)"/><path d="${estrellas(rndF(9), 40, 1024, 560)}" stroke="#fff" stroke-opacity=".6" stroke-width="5.6" stroke-linecap="round"/></svg>`, 1024, 1024);
  await shot('icon_adaptive_fg.png', marca(1024, 1024, false, .8), 1024, 1024, true);
  await shot('splash_icon.png', marca(800, 800, false, .9), 800, 800, true);
  await shot('splash.png', `<svg width="1284" height="2778"><defs>${defs}</defs><rect width="1284" height="2778" fill="url(#noche)"/><path d="${estrellas(rndF(3), 120, 1284, 1700)}" stroke="#fff" stroke-opacity=".55" stroke-width="5" stroke-linecap="round"/><circle cx="642" cy="1200" r="760" fill="url(#halo)" opacity=".7"/></svg>`, 1284, 2778);
  await shot('logo.png', logo('#10162b'), 1200, 400, true);
  await shot('logo_white.png', logo('#ffffff'), 1200, 400, true);
  await shot('onboarding_1.png', onb1, 1024, 1024);
  await shot('onboarding_2.png', onb2, 1024, 1024);
  await shot('onboarding_3.png', onb3, 1024, 1024);
  await shot('empty_guardados.png', emptyGuardados, 600, 600);
  await shot('empty_busqueda.png', emptyBusqueda, 600, 600);
  await shot('empty_sin_conexion.png', emptyRed, 600, 600);
  // Escenas de fondo de los tres modos, tomadas de la app web
  for (const m of ['noche', 'claro', 'medio']) {
    const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
    await p.addInitScript(mm => { localStorage.setItem('lector-modo', mm); }, m);
    await p.goto('http://localhost:8765/app/index.html'); await p.waitForTimeout(1500);
    await p.addStyleTag({ content: 'main,.bar,.vistas-in,.toast{visibility:hidden!important} .cielo *{animation:none!important}' });
    await p.waitForTimeout(200);
    await p.locator('.cielo').screenshot({ path: path.join(OUT, `escena_${m}.png`) }); await p.close();
  }
  await b.close();
})();

// Comparación sincronizada (idea tomada de MyBible): hasta 3 versiones apiladas con el capítulo completo,
// que se mueven juntas al mismo versículo; cada panel puede soltarse («Libre»). Al tocar una palabra del
// original se abre abajo el diccionario de su número Strong (Strong, BDB, Abbott-Smith, Thayer… de diccionarios.js).
// La vista anterior, palabra por palabra de un versículo, sigue disponible en la pestaña «Versículo».
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var ORDEN = ["Génesis","Éxodo","Levítico","Números","Deuteronomio","Josué","Jueces","Rut","1 Samuel","2 Samuel","1 Reyes","2 Reyes","1 Crónicas","2 Crónicas","Esdras","Nehemías","Ester","Job","Salmos","Proverbios","Eclesiastés","Cantares","Isaías","Jeremías","Lamentaciones","Ezequiel","Daniel","Oseas","Joel","Amós","Abdías","Jonás","Miqueas","Nahúm","Habacuc","Sofonías","Hageo","Zacarías","Malaquías","Mateo","Marcos","Lucas","Juan","Hechos","Romanos","1 Corintios","2 Corintios","Gálatas","Efesios","Filipenses","Colosenses","1 Tesalonicenses","2 Tesalonicenses","1 Timoteo","2 Timoteo","Tito","Filemón","Hebreos","Santiago","1 Pedro","2 Pedro","1 Juan","2 Juan","3 Juan","Judas","Apocalipsis"];
  var GRUPOS = [[1,5],[6,12],[13,17],[18,22],[23,27],[28,39],[40,44],[45,66]];
  function grupo(nl) { for (var i = 0; i < GRUPOS.length; i++) if (nl >= GRUPOS[i][0] && nl <= GRUPOS[i][1]) return i + 1; return 1; }
  var VERS = [
    { k: "orig", n: "Original (hebreo / griego)", c: "orig" },
    { k: "valera", n: "Reina-Valera 1909", c: "es" },
    { k: "vm", n: "Versión Moderna 1929", c: "es" },
    { k: "rv1862", n: "Reina-Valera 1862", c: "es" },
    { k: "sse", n: "Biblia del Oso 1569", c: "es" },
    { k: "kjv", n: "King James 1769", c: "en" },
    { k: "asv", n: "American Standard 1901", c: "en" },
    { k: "vulgate", n: "Vulgata Clementina", c: "la" }
  ];
  var CORTO = { orig: "Original", valera: "RV1909", vm: "VM 1929", rv1862: "RV1862", sse: "Oso 1569", kjv: "KJV", asv: "ASV", vulgate: "Vulgata" };
  // Versiones con derechos (NVI, NTV, NBLA…) por API.Bible, a través del intermediario de config.js
  var AB = ((window.LECTOR_CONFIG || {}).apibible) || {};
  var USFM = "GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV".split(" ");
  if (AB.proxy && Array.isArray(AB.biblias)) AB.biblias.forEach(function (b, i) { var k = "ab:" + b.id; VERS.splice(2 + i, 0, { k: k, n: b.n, c: b.c || "es" }); CORTO[k] = b.corto || b.n; });
  var mem = {};
  function json(u) { if (!mem[u]) mem[u] = fetch(u).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).catch(function (e) { delete mem[u]; throw e; }); return mem[u]; }
  function limpio(t) { return String(t || "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim(); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function guardado(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? d : v; } catch (e) { return d; } }
  function guardar(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sin almacenamiento */ } }

  var S = { nl: 43, cap: 1, v: 1, paneles: guardado("sinc-paneles", [{ k: "valera", sinc: true }, { k: "orig", sinc: true }, { k: "vm", sinc: true }]), dic: null, modo: guardado("sinc-modo", "sinc") };
  var raiz, cuerpo, bloqueo = false;

  function capitulo(k, nl, cap) {
    if (k === "orig") {
      var dir = nl <= 39 ? "morfo/he" : "morfo/sbl";
      return json(dir + "/g" + grupo(nl) + ".json").then(function (g) { return { orig: true, he: nl <= 39, d: ((g[nl] || {})[cap]) || {} }; });
    }
    if (k.indexOf("ab:") === 0) {
      var u = AB.proxy.replace(/\/$/, "") + "/v1/bibles/" + k.slice(3) + "/chapters/" + USFM[nl - 1] + "." + cap + "?content-type=text&include-notes=false&include-titles=false&include-chapter-numbers=false&include-verse-numbers=true&include-verse-spans=false";
      return json(u).then(function (j) {
        var t = ((j.data || {}).content || ""), d = {}, partes = t.split(/\[(\d+)\]/);
        for (var i = 1; i < partes.length; i += 2) d[partes[i]] = partes[i + 1].replace(/\s+/g, " ").trim();
        return { d: d, copy: (j.data || {}).copyright || "" };
      });
    }
    return json("biblias/" + k + "/g" + grupo(nl) + ".json").then(function (g) { return { d: ((g[nl] || {})[cap]) || {} }; });
  }
  function htmlCap(r) {
    var vs = Object.keys(r.d).map(Number).sort(function (a, b) { return a - b; });
    if (!vs.length) return '<p class="sn-vacio">Esta versión no trae este capítulo.</p>';
    return vs.map(function (v) {
      var t = r.d[v], cuerpo;
      if (r.orig) cuerpo = t.map(function (w) { var s = String(w[1] || "").replace(/[a-z]+$/, ""); return s ? '<button type="button" class="sn-w" data-s="' + s + '">' + esc(w[0]) + "</button>" : esc(w[0]); }).join(" ");
      else cuerpo = esc(limpio(t));
      return '<p class="sn-v" data-v="' + v + '"' + (r.orig && r.he ? ' dir="rtl" lang="he"' : r.orig ? ' lang="grc"' : "") + '><b class="sn-n">' + v + "</b> " + cuerpo + "</p>";
    }).join("") + (r.copy ? '<p class="sn-copy">' + esc(r.copy) + " · API.Bible</p>" : "");
  }

  function pintar() {
    var ref = ORDEN[S.nl - 1] + " " + S.cap;
    raiz.querySelector(".sn-ref").value = ref;
    var h = "";
    S.paneles.forEach(function (p, i) {
      h += '<section class="sn-panel" data-i="' + i + '" aria-label="' + esc(CORTO[p.k]) + '"><div class="sn-h">' +
        '<label class="sn-vis"><span class="sn-oculto">Versión del panel ' + (i + 1) + '</span><select data-ver="' + i + '">' + VERS.map(function (x) { return '<option value="' + x.k + '"' + (x.k === p.k ? " selected" : "") + ">" + esc(CORTO[x.k]) + "</option>"; }).join("") + "</select></label>" +
        '<button type="button" class="sn-sinc" data-sinc="' + i + '" aria-pressed="' + (p.sinc ? "true" : "false") + '" title="' + (p.sinc ? "Se mueve con los demás paneles" : "Se mueve solo") + '">' + (p.sinc ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 15l6-6M10 6l1-1a4 4 0 0 1 6 6l-1 1M14 18l-1 1a4 4 0 0 1-6-6l1-1"/></svg>Sinc.' : "Libre") + "</button>" +
        '<span class="sn-pos" data-pos="' + i + '">' + esc(ORDEN[S.nl - 1]) + " " + S.cap + ":" + S.v + "</span>" +
        (S.paneles.length > 1 ? '<button type="button" class="sn-x" data-quitar="' + i + '" aria-label="Quitar este panel">×</button>' : "") +
        '</div><div class="sn-txt" data-txt="' + i + '"><p class="sn-vacio">Cargando…</p></div></section>';
    });
    cuerpo.innerHTML = h;
    raiz.querySelector('[data-sn="mas"]').hidden = S.paneles.length >= 3;
    S.paneles.forEach(function (p, i) {
      capitulo(p.k, S.nl, S.cap).then(function (r) {
        var box = cuerpo.querySelector('[data-txt="' + i + '"]'); if (!box) return;
        box.innerHTML = htmlCap(r);
        box.addEventListener("scroll", function () { alMover(i); }, { passive: true });
        irA(box, S.v, true);
      }).catch(function () { var box = cuerpo.querySelector('[data-txt="' + i + '"]'); if (box) box.innerHTML = '<p class="sn-vacio">No se pudo cargar (¿sin conexión?).</p>'; });
    });
    pintarDic();
    guardar("sinc-paneles", S.paneles);
  }
  function irA(box, v, sinAnim) {
    var p = box.querySelector('[data-v="' + v + '"]') || box.querySelector("[data-v]"); if (!p) return;
    bloqueo = true; box.scrollTop = p.offsetTop - box.offsetTop - 4; setTimeout(function () { bloqueo = false; }, sinAnim ? 60 : 120);
  }
  function primeroVisible(box) {
    var ps = box.querySelectorAll("[data-v]"), top = box.scrollTop + box.offsetTop + 8;
    for (var i = 0; i < ps.length; i++) if (ps[i].offsetTop + ps[i].offsetHeight > top) return +ps[i].dataset.v;
    return 1;
  }
  var tic = null;
  function alMover(i) {
    if (bloqueo) return;
    var box = cuerpo.querySelector('[data-txt="' + i + '"]'), v = primeroVisible(box), pos = cuerpo.querySelector('[data-pos="' + i + '"]');
    if (pos) pos.textContent = ORDEN[S.nl - 1] + " " + S.cap + ":" + v;
    if (!S.paneles[i].sinc) return;
    S.v = v;
    clearTimeout(tic);
    tic = setTimeout(function () {
      S.paneles.forEach(function (p, j) {
        if (j === i || !p.sinc) return;
        var b = cuerpo.querySelector('[data-txt="' + j + '"]'); if (!b) return;
        if (primeroVisible(b) !== v) irA(b, v);
        var ps = cuerpo.querySelector('[data-pos="' + j + '"]'); if (ps) ps.textContent = ORDEN[S.nl - 1] + " " + S.cap + ":" + v;
      });
    }, 40);
  }

  function pintarDic() {
    var d = raiz.querySelector(".sn-dic");
    if (!S.dic) { d.hidden = true; raiz.classList.remove("con-dic"); return; }
    d.hidden = false; raiz.classList.add("con-dic");
    var pref = S.dic[0] === "G" ? "g" : "h";
    d.querySelector(".sn-dic-cod").textContent = S.dic;
    var cab = d.querySelector(".sn-dic-lema"), box = d.querySelector(".sn-dic-box");
    cab.textContent = "";
    json("morfo/lex-" + pref + ".json").then(function (L) {
      var e = L[S.dic]; if (!e) return;
      cab.innerHTML = '<span class="sn-lema" lang="' + (pref === "h" ? "he" : "grc") + '">' + esc(e.l || "") + "</span> <b>" + esc(e.x || "") + "</b>" + (e.es && e.es.length ? ' · RV1909: ' + esc(e.es.slice(0, 4).join(", ")) : "");
    }).catch(function () {});
    if (window.PLDic) window.PLDic.render(box, S.dic, { onStrong: function (c) { S.dic = c; pintarDic(); } });
    else box.textContent = "Diccionario no disponible.";
  }

  function leer(t) {
    var m = /^\s*([1-3]?\s*[^\d:]+?)\s*(\d+)(?:\s*[:.,]\s*(\d+))?/.exec(t || ""); if (!m) return null;
    var nl = window.YadaLibro ? window.YadaLibro(m[1]) : 0; return nl ? { nl: nl, cap: +m[2], v: m[3] ? +m[3] : 1 } : null;
  }
  function ir(nl, cap, v) { S.nl = nl; S.cap = Math.max(1, cap); S.v = v || 1; S.dic = null; pintar(); }

  function modo(m) {
    S.modo = m; guardar("sinc-modo", m);
    var sec = $("comparar"); if (!sec) return;
    raiz.hidden = m !== "sinc";
    ["fc", "cmp", "cmp-ms"].forEach(function (id) { var x = $(id); if (x) x.classList.toggle("sn-fuera", m === "sinc"); });
    sec.querySelectorAll(".cmp-par").forEach(function (x) { x.classList.toggle("sn-fuera", m === "sinc"); });
    sec.querySelectorAll(".sn-modo button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.m === m ? "true" : "false"); });
    var p = sec.querySelector(".p-hero p"); if (p) p.textContent = m === "sinc" ? "Hasta tres versiones del capítulo, una sobre otra, que avanzan juntas. Toca una palabra del original para ver su diccionario." : "Elige un versículo y compáralo en el idioma original y en dos versiones. Toca una palabra del original para ver su análisis.";
    if (m === "sinc" && !cuerpo.children.length) pintar();
  }

  function init() {
    var sec = $("comparar"); if (!sec || $("sinc")) return;
    var sw = document.createElement("div"); sw.className = "sn-modo"; sw.setAttribute("role", "group"); sw.setAttribute("aria-label", "Tipo de comparación");
    sw.innerHTML = '<button type="button" data-m="sinc" aria-pressed="true">Capítulo sincronizado</button><button type="button" data-m="vers" aria-pressed="false">Versículo palabra por palabra</button>';
    var hero = sec.querySelector(".p-hero"); hero.parentNode.insertBefore(sw, hero.nextSibling);
    raiz = document.createElement("div"); raiz.id = "sinc"; raiz.className = "sn";
    raiz.innerHTML = '<form class="sn-bar" autocomplete="off"><button type="button" class="sn-nav" data-sn="ant" aria-label="Capítulo anterior">‹</button><label class="sn-oculto" for="sn-ref">Capítulo</label><input id="sn-ref" class="sn-ref" placeholder="Génesis 1"><button type="button" class="sn-nav" data-sn="sig" aria-label="Capítulo siguiente">›</button><button type="button" class="sn-mas" data-sn="mas">+ Versión</button></form>' +
      '<div class="sn-cuerpo"></div>' +
      '<section class="sn-dic" hidden aria-label="Diccionario"><div class="sn-dic-h"><b>Diccionario</b><span class="sn-dic-cod"></span><span class="sn-sp"></span><button type="button" class="sn-x" data-sn="cerrar" aria-label="Cerrar diccionario">×</button></div><p class="sn-dic-lema"></p><div class="sn-dic-box"></div></section>';
    sw.parentNode.insertBefore(raiz, sw.nextSibling);
    cuerpo = raiz.querySelector(".sn-cuerpo");
    sw.addEventListener("click", function (e) { var b = e.target.closest("button[data-m]"); if (b) modo(b.dataset.m); });
    raiz.querySelector("form").addEventListener("submit", function (e) { e.preventDefault(); var r = leer(raiz.querySelector(".sn-ref").value); if (r) ir(r.nl, r.cap, r.v); });
    raiz.addEventListener("change", function (e) { var s = e.target.closest("select[data-ver]"); if (s) { S.paneles[+s.dataset.ver].k = s.value; pintar(); } });
    raiz.addEventListener("click", function (e) {
      var w = e.target.closest(".sn-w"); if (w) { cuerpo.querySelectorAll(".sn-w.on").forEach(function (x) { x.classList.remove("on"); }); w.classList.add("on"); S.dic = w.dataset.s; pintarDic(); return; }
      var b = e.target.closest("[data-sinc],[data-quitar],[data-sn]"); if (!b) return;
      if (b.dataset.sinc != null) { var p = S.paneles[+b.dataset.sinc]; p.sinc = !p.sinc; if (p.sinc) { var bx = cuerpo.querySelector('[data-txt="' + b.dataset.sinc + '"]'); if (bx) irA(bx, S.v); } b.setAttribute("aria-pressed", p.sinc ? "true" : "false"); b.innerHTML = p.sinc ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 15l6-6M10 6l1-1a4 4 0 0 1 6 6l-1 1M14 18l-1 1a4 4 0 0 1-6-6l1-1"/></svg>Sinc.' : "Libre"; guardar("sinc-paneles", S.paneles); return; }
      if (b.dataset.quitar != null) { S.paneles.splice(+b.dataset.quitar, 1); pintar(); return; }
      var a = b.dataset.sn;
      if (a === "mas" && S.paneles.length < 3) { var usadas = S.paneles.map(function (x) { return x.k; }), nueva = VERS.filter(function (x) { return usadas.indexOf(x.k) < 0; })[0]; S.paneles.push({ k: nueva ? nueva.k : "valera", sinc: true }); pintar(); }
      if (a === "ant") { if (S.cap > 1) ir(S.nl, S.cap - 1); else if (S.nl > 1) json("biblias/valera/g" + grupo(S.nl - 1) + ".json").then(function (g) { ir(S.nl - 1, Math.max.apply(null, Object.keys(g[S.nl - 1] || { 1: 1 }).map(Number))); }); }
      if (a === "sig") json("biblias/valera/g" + grupo(S.nl) + ".json").then(function (g) { if ((g[S.nl] || {})[S.cap + 1]) ir(S.nl, S.cap + 1); else if (S.nl < 66) ir(S.nl + 1, 1); });
      if (a === "cerrar") { S.dic = null; cuerpo.querySelectorAll(".sn-w.on").forEach(function (x) { x.classList.remove("on"); }); pintarDic(); }
    });
    // Abre en el pasaje del Estudio si hay uno
    var m = /^#e\/(.+)$/.exec(location.hash || ""); var r0 = m && leer(decodeURIComponent(m[1])); if (r0) { S.nl = r0.nl; S.cap = r0.cap; S.v = r0.v; }
    new MutationObserver(function () { if (!sec.hidden && S.modo === "sinc" && !cuerpo.children.length) pintar(); }).observe(sec, { attributes: true, attributeFilter: ["hidden"] });
    modo(S.modo);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
  window.YadaSinc = { ir: function (t) { var r = leer(t); if (r) ir(r.nl, r.cap, r.v); } };
})();

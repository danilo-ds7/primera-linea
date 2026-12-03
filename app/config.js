// Configuración opcional del Lector.
// API.Bible (cuenta de Danilo, app «Conociendo Lector», plan Starter no comercial): versiones con derechos leídas en vivo.
// La clave va como APIBIBLE_KEY en Netlify (función netlify/functions/apibible.mjs); la página nunca la ve.
// «proxy» = https://<sitio>.netlify.app/api/apibible  ·  Ids comprobados el 03-12-2026 (todas responden 200).
// IA (pestañas Preguntar y Análisis): Claude (API de Anthropic) a través de la función de Netlify netlify/functions/asistente.mjs,
// igual que el chat de DSDATA. La clave ANTHROPIC_API_KEY queda en Netlify. Los embeddings de Análisis usan Gemini (GEMINI_KEY).
window.LECTOR_CONFIG = {
  ia: {
    proxy: "",            // por ejemplo "https://conociendo-ia.netlify.app/api/asistente"
    modelo: "claude-opus-5-5",
    embeddings: "gemini-embedding-001"
  },
  apibible: {
    proxy: "",            // por ejemplo "https://conociendo-ia.netlify.app/api/apibible"
    biblias: [
      { id: "01c25b8715dbb632-01", n: "Nueva Versión Internacional (NVI)", corto: "NVI", c: "es" },
      { id: "826f63861180e056-01", n: "Nueva Traducción Viviente (NTV)", corto: "NTV", c: "es" },
      { id: "ce11b813f9a27e20-01", n: "Nueva Biblia de las Américas (NBLA)", corto: "NBLA", c: "es" },
      { id: "e1592fe262f26754-01", n: "Nueva Biblia Viva (NBV)", corto: "NBV", c: "es" },
      { id: "b32b9d1b64b4ef29-01", n: "La Biblia en Español Sencillo", corto: "BES", c: "es" },
      { id: "48acedcf8595c754-01", n: "Palabra de Dios para ti", corto: "PDT", c: "es" },
      { id: "482ddd53705278cc-02", n: "Versión Biblia Libre", corto: "VBL", c: "es" }
    ]
  }
};

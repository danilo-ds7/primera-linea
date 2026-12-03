-- Ajustes de la conversión LaTeX -> página web de la serie «Atributos de Dios».

local cajas = {
  cita = true, nota = true, filologia = true, verso = true, fuente = true,
  hebverso = true, refapa = true, resumen = true, rotulo = true,
}

-- Hebreo y griego con su tipografía del sitio
function Span(el)
  local lang = el.attributes.lang
  if lang then
    if lang:match("^he") then
      el.classes:insert("heb")
    elseif lang:match("^el") or lang:match("^grc") then
      el.classes:insert("grk")
      el.attributes.lang = "grc"
    end
  end
  -- los colores del PDF no se trasladan a la web
  if el.attributes.style and el.attributes.style:match("^color") then
    el.attributes.style = nil
    local sin_atributos = true
    for _ in pairs(el.attributes) do sin_atributos = false; break end
    if #el.classes == 0 and sin_atributos then
      return el.content
    end
  end
  return el
end

function Div(el)
  for i, c in ipairs(el.classes) do
    if cajas[c] then
      el.classes[i] = "tex-" .. c
    end
  end
  if el.classes:includes("center") then
    el.classes = pandoc.List({ "tex-centro" })
  end
  return el
end

-- Las figuras TikZ ocupan el ancho del texto
function Image(el)
  el.caption = {}
  if el.src:match("%.svg$") then
    el.classes:insert("tex-fig")
    el.attributes.width = nil
    el.attributes.height = nil
  end
  return el
end

-- Los encabezados del PDF numerados no llevan número en la web; los * quedan igual
function Header(el)
  el.classes = el.classes:filter(function(c) return c ~= "unnumbered" end)
  return el
end

-- Versalitas (SEÑOR) como en el PDF
function SmallCaps(el)
  return pandoc.Span(el.content, { class = "smallcaps" })
end

-- Tablas: si la primera fila está en negrita, es el encabezado
local function fila_en_negrita(row)
  for _, cell in ipairs(row.cells) do
    local blocks = cell.contents
    if #blocks ~= 1 or blocks[1].t ~= "Plain" and blocks[1].t ~= "Para" then return false end
    local inl = blocks[1].content
    if #inl ~= 1 or inl[1].t ~= "Strong" then return false end
  end
  return #row.cells > 0
end

-- Filas de grupo (\multicolumn{n}{l}{I. Ser}): la tabla pipe no admite celdas que abarcan varias
-- columnas; la fila se conserva con el rótulo en la primera celda (clase fila-grupo, ver styles.scss)
-- y celdas vacías hasta completar el ancho, como separador visible igual que en el PDF.
local function filas_de_grupo(el)
  local ncols = #el.colspecs
  for _, cuerpo in ipairs(el.bodies) do
    for _, fila in ipairs(cuerpo.body) do
      local celdas, total = pandoc.List(), 0
      local unica = #fila.cells == 1 and fila.cells[1].col_span > 1
      for _, c in ipairs(fila.cells) do
        local span = c.col_span
        if span > 1 then
          if unica then
            local inl = pandoc.utils.blocks_to_inlines(c.contents)
            c.contents = pandoc.Blocks({ pandoc.Plain({ pandoc.Span(inl, { class = "fila-grupo" }) }) })
          end
          c.col_span = 1
          celdas:insert(c)
          for _ = 2, span do celdas:insert(pandoc.Cell({})) end
        else
          celdas:insert(c)
        end
        total = total + span
      end
      for _ = total + 1, ncols do celdas:insert(pandoc.Cell({})) end
      fila.cells = celdas
    end
  end
end

function Table(el)
  filas_de_grupo(el)
  if #el.head.rows == 0 and #el.bodies > 0 and #el.bodies[1].body > 0 then
    local primera = el.bodies[1].body[1]
    if fila_en_negrita(primera) then
      for _, cell in ipairs(primera.cells) do
        cell.contents = pandoc.Blocks({ pandoc.Plain(pandoc.utils.blocks_to_inlines(cell.contents)[1].content) })
      end
      el.head.rows = { primera }
      el.bodies[1].body:remove(1)
    end
  end
  return el
end

-- Figuras: si el PDF les pone pie numerado (\caption, «Figura N: ...»), la web lo conserva con la
-- numeración cruzada de Quarto (id fig-...). Sin \caption, sin pie: el pie viene escrito en el texto.
local function id_quarto(prefijo, id)
  return prefijo .. "-" .. id:gsub("^%a+:", ""):gsub("[^%w_-]", "-")
end

local n_fig_sin_id = 0
function Figure(el)
  local imgs = {}
  el.content:walk({ Image = function(i) table.insert(imgs, i) end })
  local pie = pandoc.utils.blocks_to_inlines(el.caption.long or {})
  if #imgs == 1 and #pie > 0 then
    local id = el.identifier
    if id == "" then n_fig_sin_id = n_fig_sin_id + 1; id = "fig:sin-rotulo-" .. n_fig_sin_id end
    local out = pandoc.List({ pandoc.Div({ pandoc.Para({ imgs[1] }), pandoc.Para(pie) },
                                         { id = id_quarto("fig", id) }) })
    -- lo demás que trae la figura (la «Nota.») va debajo del pie, como en el PDF
    for _, b in ipairs(el.content) do
      local tiene_img = false
      pandoc.walk_block(b, { Image = function() tiene_img = true end })
      if not tiene_img then out:insert(b) end
    end
    return out
  end
  if #imgs == 1 then return pandoc.Para({ imgs[1] }) end
  return el
end

-- Tablas con \caption (y \label{tab:x}): numeración cruzada de Quarto (::: {#tbl-x}), para que la web
-- diga «Tabla 1: ...» igual que el PDF y \ref{tab:x} dé el mismo número. Quarto solo numera ids tbl-.
local function tiene_pie(t)
  return #pandoc.utils.blocks_to_inlines(t.caption.long or {}) > 0
end

local function tablas_numeradas(doc)
  local ids = {}
  doc = doc:walk({
    Div = function(d)
      if d.identifier:match("^tab:") and #d.content >= 1 and d.content[1].t == "Table" and tiene_pie(d.content[1]) then
        d.identifier = id_quarto("tbl", d.identifier)
        d.content[1].attributes["numerada"] = "1"
        ids[d.identifier] = true
        return d
      end
    end,
  })
  local n = 0
  doc = doc:walk({
    Table = function(t)
      if t.attributes["numerada"] then
        t.attributes["numerada"] = nil
        return t
      end
      if tiene_pie(t) then
        -- tabla con pie pero sin \label (o con el id puesto en la propia tabla): también numera en el PDF
        local id = t.identifier
        if id == "" then n = n + 1; id = "tab:sin-rotulo-" .. n end
        t.identifier = ""
        local d = pandoc.Div({ t }, { id = id_quarto("tbl", id) })
        ids[d.identifier] = true
        return d
      end
    end,
  })
  return doc, ids
end

-- \ref{tab:x} / \ref{fig:x} -> [-@tbl-x] (Quarto pone el número y el enlace; «Tabla» ya está en el texto).
-- Si el destino no existe en la página, queda el número como texto, sin enlace roto.
local function referencias_cruzadas(doc, ids)
  doc:walk({ Div = function(d) if d.identifier:match("^fig%-") then ids[d.identifier] = true end end })
  return doc:walk({
    Link = function(l)
      local ref = l.attributes["reference"]
      if not (l.attributes["reference-type"] and ref) then return nil end
      local prefijo = ref:match("^tab:") and "tbl" or (ref:match("^fig:") and "fig")
      if not prefijo then return nil end
      local id = id_quarto(prefijo, ref)
      if ids[id] then
        return pandoc.Cite({ pandoc.Str("[-@" .. id .. "]") }, { pandoc.Citation(id, "SuppressAuthor") })
      end
      return l.content
    end,
  })
end

-- Referencias: se ordenan alfabéticamente (APA) y quedan en una pestaña desplegable
local titulos_ref = {
  ["referencias"] = true, ["referencias bibliograficas"] = true,
  ["bibliografia"] = true, ["obras citadas"] = true,
}

local acentos = {
  ["á"]="a", ["é"]="e", ["í"]="i", ["ó"]="o", ["ú"]="u", ["ü"]="u", ["ñ"]="n",
  ["Á"]="a", ["É"]="e", ["Í"]="i", ["Ó"]="o", ["Ú"]="u", ["Ü"]="u", ["Ñ"]="n",
  ["à"]="a", ["è"]="e", ["ì"]="i", ["ò"]="o", ["ù"]="u", ["ç"]="c", ["ö"]="o", ["ä"]="a",
}

local function normal(t)
  for k, v in pairs(acentos) do t = t:gsub(k, v) end
  t = t:lower():gsub("^[%s%p]+", "")
  -- APA: en obras sin autor se ignora el artículo inicial del título
  for _, art in ipairs({ "the ", "an ", "a ", "el ", "la ", "los ", "las ", "lo ", "un ", "una " }) do
    if t:sub(1, #art) == art then t = t:sub(#art + 1); break end
  end
  return t
end

-- Separa el bloque de referencias en entradas individuales
local function entradas(bloques)
  local lista = {}
  for _, b in ipairs(bloques) do
    if b.t == "BulletList" or b.t == "OrderedList" then
      for _, item in ipairs(b.content) do table.insert(lista, pandoc.Div(item, { class = "tex-refapa" })) end
    elseif b.t == "Div" and not b.classes:includes("tex-refapa") and #b.content > 1 then
      for _, x in ipairs(entradas(b.content)) do table.insert(lista, x) end
    elseif b.t == "Para" or b.t == "Plain" then
      table.insert(lista, pandoc.Div({ b }, { class = "tex-refapa" }))
    elseif b.t ~= "HorizontalRule" then
      table.insert(lista, b)
    end
  end
  return lista
end

local n_refs = 0
local function plegable(bloques)
  n_refs = n_refs + 1
  local lista = entradas(bloques)
  local claves = {}
  for i, e in ipairs(lista) do claves[e] = { normal(pandoc.utils.stringify(e)), i } end
  table.sort(lista, function(a, b)
    local x, y = claves[a], claves[b]
    if x[1] == y[1] then return x[2] < y[2] end
    return x[1] < y[1]
  end)
  local out = pandoc.List({ pandoc.RawBlock("html",
    '<details class="plegable plegable-refs" id="referencias' .. (n_refs > 1 and ('-' .. n_refs) or '') .. '"><summary>Referencias <span class="refs-n">' ..
    #lista .. '</span></summary><div class="plegable-body refs-lista">') })
  out:extend(lista)
  out:insert(pandoc.RawBlock("html", "</div></details>"))
  return out
end

function Pandoc(doc)
  local ids
  doc, ids = tablas_numeradas(doc)
  doc = referencias_cruzadas(doc, ids)
  local nuevos, i, b = pandoc.List(), 1, doc.blocks
  while i <= #b do
    local blk = b[i]
    if blk.t == "Header" and titulos_ref[normal(pandoc.utils.stringify(blk))] then
      local j, cuerpo = i + 1, pandoc.List()
      while j <= #b and not (b[j].t == "Header" and b[j].level <= blk.level) do
        cuerpo:insert(b[j]); j = j + 1
      end
      if #cuerpo > 0 then nuevos:extend(plegable(cuerpo)) end
      i = j
    else
      nuevos:insert(blk); i = i + 1
    end
  end
  doc.blocks = nuevos
  return doc
end

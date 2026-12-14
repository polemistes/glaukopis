-- Tables for LaTeX.
--
-- Pandoc writes a table for LaTeX as a `longtable`, which may go over
-- several pages and stands in the middle of the page. That is what a table
-- is here when it stands by itself, with where it stands set by the
-- lengths `longtable` has for that. Beside other things, or with the text
-- flowing around it, a table must be a `tabular`, which `longtable` cannot
-- be made to be: there what Pandoc wrote is rewritten.
--
-- The lines, the grounds and the text of the cells are the design's: which
-- there are is said of the table, and how they look in the preamble
-- (`crates/core/src/export/latex.rs`).
--
-- The tables that are meant are those within a block of the class
-- `gk-tabular`, which says of the table what is to be known: see
-- `crates/core/src/document/placing.rs`. Run after citeproc.

-- What is said of the columns, with a line between them and at the sides where
-- there is one, and the room of the cells at the sides of the table too.
local function columns(said, has)
  local out = {}
  local depth = 0
  local piece = ''
  said = said:gsub('^%s*@{}', ''):gsub('@{}%s*$', '')
  -- The width of a column is told of the width that is left beside the room of the cells.
  said = said:gsub('%(\\linewidth %- (%d+)\\tabcolsep%)', function(n)
    return string.format('(\\linewidth - %d\\tabcolsep)', tonumber(n) + 2)
  end)
  -- A column is a letter, or what stands before one with it.
  for c in said:gmatch('.') do
    piece = piece .. c
    if c == '{' then
      depth = depth + 1
    elseif c == '}' then
      depth = depth - 1
    end
    if depth == 0 and (c == 'l' or c == 'c' or c == 'r' or (c == '}' and piece:match('p{'))) then
      out[#out + 1] = piece
      piece = ''
    end
  end
  local side = has.sides and '|' or ''
  return side .. table.concat(out, has.columns and '|' or '') .. piece .. side
end

-- The table as Pandoc wrote it, with the lines and the grounds that it has.
local function ruled(tex, a)
  local has = {}
  for line in (a.lines or ''):gmatch('%a+') do
    has[line] = true
  end
  tex = tex:gsub('(\\begin{longtable}%[%]){(.-@{})}\n', function(open, said)
    return open .. '{' .. columns(said, has) .. '}\n'
  end, 1)
  for line, command in pairs({ top = 'toprule', head = 'midrule', foot = 'bottomrule' }) do
    if not has[line] then
      tex = tex:gsub('\\' .. command .. '\\noalign{}\n', '')
    end
  end
  local other = a.other ~= '' and a.other or nil
  local head = a.head ~= '' and a.head or nil
  if not (has.rows or other or head) then
    return tex
  end
  -- Row by row. A line may be broken within a cell, which is then a box of its own.
  local open, within = tex:match('^(.-\\begin{longtable}[^\n]*\n)(.*)$')
  if not open then
    return tex
  end
  -- What is said of columns with a width goes on over more lines.
  local out, row, inner, n, body = {}, {}, 0, 0, not within:find('\\endhead\n', 1, true)
  for line in within:gmatch('([^\n]*)\n') do
    local command = line:match('^\\(%a+)')
    if #row == 0 and (command == 'toprule' or command == 'midrule' or command == 'bottomrule' or line:match('^\\end')) then
      if line:match('^\\endlastfoot') or (line:match('^\\endhead') and not within:find('\\endlastfoot\n', 1, true)) then
        body = true
      end
      out[#out + 1] = line
    elseif #row == 0 and line:match('^%s+') and n == 0 then
      out[#out + 1] = line
    else
      if #row == 0 and body then
        n = n + 1
        if has.rows and n > 1 then
          out[#out + 1] = '\\hline'
        end
        if other and n % 2 == 0 then
          out[#out + 1] = string.format('\\rowcolor[HTML]{%s}', other:upper())
        end
      elseif #row == 0 and head then
        out[#out + 1] = string.format('\\rowcolor[HTML]{%s}', head:upper())
      end
      row[#row + 1] = line
      for _ in line:gmatch('\\begin{minipage}') do
        inner = inner + 1
      end
      for _ in line:gmatch('\\end{minipage}') do
        inner = inner - 1
      end
      out[#out + 1] = line
      if inner == 0 and line:match('\\\\%s*$') then
        row = {}
      end
    end
  end
  return open .. table.concat(out, '\n') .. '\n'
end

-- A table that stands in something: not one that may go over pages.
local function fixed(tex)
  tex = tex:gsub('^%s*{\\def\\LTcaptype{none}[^\n]*\n', '')
  tex = tex:gsub('\n}%s*$', '\n')
  tex = tex:gsub('\\begin{longtable}%[%]', '\\begin{tabular}')
  tex = tex:gsub('\\end{longtable}', '\\end{tabular}')
  tex = tex:gsub('\\endhead\n', '')
  tex = tex:gsub('\\endfirsthead\n', '')
  -- The line under the table is written before what the table holds.
  local foot = tex:match('(\\bottomrule\\noalign{})\n\\endlastfoot\n')
  if foot then
    tex = tex:gsub('\\bottomrule\\noalign{}\n\\endlastfoot\n', '', 1)
    tex = tex:gsub('\\end{tabular}', function()
      return '\\bottomrule\\noalign{}\n\\end{tabular}'
    end, 1)
  else
    tex = tex:gsub('\\endlastfoot\n', '')
  end
  return tex
end

-- The notes at the end, which `notes.lua` has gathered, in the style they have.
local function gathered(el)
  el.content:insert(1, pandoc.RawBlock('latex', '\\begin{Endnotes}'))
  el.content:insert(pandoc.RawBlock('latex', '\\end{Endnotes}'))
  return el
end

function Div(el)
  if not FORMAT:match('latex') then
    return nil
  end
  if el.identifier == 'gk-notes' then
    return gathered(el)
  end
  if not el.classes:includes('gk-tabular') then
    return nil
  end
  local out = pandoc.List()
  for _, block in ipairs(el.content) do
    if block.t == 'Table' then
      local tex = ruled(pandoc.write(pandoc.Pandoc({ block }), 'latex'), el.attributes)
      local open = '{\\tabletext'
      if el.attributes.kind == 'fixed' then
        tex = fixed(tex)
      else
        local left, right = '\\fill', '\\fill'
        if el.attributes.stand == 'left' then
          left = '0pt'
        elseif el.attributes.stand == 'right' then
          right = '0pt'
        end
        open = open .. string.format('\\setlength\\LTleft{%s}\\setlength\\LTright{%s}', left, right)
      end
      out:insert(pandoc.RawBlock('latex', open .. '\n' .. tex .. '}'))
    else
      out:insert(block)
    end
  end
  return out
end

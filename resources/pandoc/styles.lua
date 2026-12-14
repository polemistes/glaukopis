-- Gives the bibliography and the notes gathered at the end the paragraph
-- styles that the pattern document defines for them, and the styles of
-- figures the names that Writer knows them by. Run after citeproc, and
-- after notes.lua.

local function style_blocks(blocks, name)
  local out = {}
  for _, block in ipairs(blocks) do
    if block.t == 'Div' then
      -- The entries of a bibliography are blocks within the block.
      block.content = style_blocks(block.content, name)
      out[#out + 1] = block
    elseif block.t == 'Para' or block.t == 'Plain' then
      out[#out + 1] = pandoc.Div({ block }, pandoc.Attr('', {}, { ['custom-style'] = name }))
    else
      out[#out + 1] = block
    end
  end
  return out
end

-- A style is named in a document of Writer without spaces.
local function writer_name(name)
  -- The one that Pandoc has of its own, as the pattern document writes it.
  if name == 'First Paragraph' then
    return 'First_20_paragraph'
  end
  return (name:gsub(' ', '_20_'))
end

-- The style of a run of words (a kind of words, a speaker, a stage
-- direction), named as Writer names it.
function Span(el)
  local style = el.attributes['custom-style']
  -- The number of a name, which is set as the style of the name says when
  -- the document is written (`export/writer/content.rs`).
  if FORMAT:match('odt') and el.classes:includes('header-section-number') then
    el.attributes['custom-style'] = 'GkNumber'
    return el
  end
  if style and style:find(' ') and FORMAT:match('odt') then
    el.attributes['custom-style'] = writer_name(style)
    return el
  end
  -- The number before a name, which is then set as the names of its style have it (`export/word/right.rs`).
  if el.classes:includes('header-section-number') and FORMAT:match('docx') then
    el.attributes['custom-style'] = 'Section Number'
    return el
  end
  return nil
end

-- In a document of Writer a name that no contents is to have is told so
-- (`export/writer/content.rs`), since Pandoc lists every one there.
function Header(el)
  if FORMAT:match('odt') and el.classes:includes('unlisted') then
    return { pandoc.RawBlock('opendocument', '<!--gk:unlisted-->'), el }
  end
  return nil
end

-- Pandoc gives lines of verse no style in a document of Writer: they are
-- made one paragraph, whose lines they are.
local function lines_in_one(blocks)
  return blocks:map(function (block)
    if block.t ~= 'LineBlock' then
      return block
    end
    local line = pandoc.Inlines({})
    for i, inlines in ipairs(block.content) do
      if i > 1 then
        line:insert(pandoc.LineBreak())
      end
      line:extend(inlines)
    end
    return pandoc.Para(line)
  end)
end

-- A list of what stands under an element, which is written out
-- (`export/made.rs`): each of its entries a paragraph, as in the lists
-- that Writer fills. How deep each stands is told by what it names.
local function entries(blocks, name, out)
  for _, block in ipairs(blocks) do
    if block.t == 'BulletList' then
      for _, item in ipairs(block.content) do
        entries(item, name, out)
      end
    elseif block.t == 'Plain' or block.t == 'Para' then
      out:insert(pandoc.Div({ pandoc.Para(block.content) }, pandoc.Attr('', {}, { ['custom-style'] = name })))
    end
  end
  return out
end

local entry_names = { toc = 'Contents 1', lof = 'Figure Index 1', lot = 'Table index 1' }

function Div(el)
  local style = el.attributes['custom-style']
  if FORMAT:match('odt') then
    if style then
      el.content = lines_in_one(el.content)
      el.attributes['custom-style'] = writer_name(style)
      return el
    end
    if el.classes:includes('gk-made-list') then
      local name = writer_name(entry_names[el.attributes['of']] or 'Contents 1')
      return entries(el.content, name, pandoc.Blocks({}))
    end
  end
  -- The bibliography, and those of the elements deeper down, each named by its number (record 0182).
  if (el.identifier == 'refs' or el.identifier:match('^gk%-refs%-')) and FORMAT:match('odt') then
    el.content = style_blocks(el.content, 'Bibliography')
    return el
  end
  if el.identifier == 'gk-notes' and (FORMAT:match('odt') or FORMAT:match('docx')) then
    el.content = style_blocks(el.content, 'Endnotes')
    return el
  end
  return nil
end

-- A citation that the writer has set in italics: a title that the reference
-- style has in italics in it stands upright, as is the custom, and a note
-- that the style makes of it is not in italics with it. LaTeX does so by
-- itself. Run after citeproc, before the filters that place the notes.

local parts

-- What is in italics together is one, up to what is not.
parts = function (inlines)
  local out, run = pandoc.Inlines({}), pandoc.Inlines({})
  local function close()
    if #run > 0 then
      out:insert(pandoc.Emph(run))
    end
    run = pandoc.Inlines({})
  end
  for _, inline in ipairs(inlines) do
    if inline.t == 'Emph' then
      close()
      out:extend(inline.content)
    elseif inline.t == 'Note' then
      close()
      out:insert(inline)
    elseif inline.content then
      close()
      inline.content = parts(inline.content)
      out:insert(inline)
    else
      run:insert(inline)
    end
  end
  close()
  return out
end

function Emph(el)
  local only = #el.content == 1 and el.content[1]
  if only and only.t == 'Span' and only.classes:includes('gk-cited-em') then
    return parts(only.content)
  end
  return nil
end

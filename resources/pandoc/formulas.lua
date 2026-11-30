-- Formulas as Typst writes them.
--
-- The core writes a document as Typst itself, but for its formulas, which
-- are written in the notation of TeX: each is given to Pandoc alone, in a
-- document of formulas read and written as JSON, and comes back as the
-- Typst that Pandoc makes of it (see `crates/core/src/export/asked.rs`).
-- One that cannot be read comes back as its text, with a warning.

function Math(el)
  local typst = pandoc.write(pandoc.Pandoc({ pandoc.Plain({ el }) }), 'typst')
  return pandoc.RawInline('typst', (typst:gsub('%s+$', '')))
end

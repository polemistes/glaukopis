# Layouts, which the files and the code call formats: their kinds, and the rows by which their looks are set in the look of a document.

## The kinds of document layout, as the layouts are grouped by them.


## Layouts of the writer's own, kept from the changes of a document.


## Words that stand in several parts.

format-size = Storleik
format-bold = Feit
format-italic = Kursiv
format-letters = Bokstavar
format-alignment = Justering
format-line-spacing = Linjeavstand
format-as-the-text = Som teksten
# Beside a size of 0, in the place of its unit.
format-as-the-text-zero = som teksten
format-align-left = Venstre
format-align-center = Midtstilt
format-align-right = Høgre
format-align-justified = Blokkjustert
format-align-ragged = Venstre, ujamn høgremarg
format-case-none = Som skrive
format-case-upper = STORE BOKSTAVAR
format-case-smallcaps = Kapitélar
format-spacing-single = Enkel
format-spacing-one-and-a-half = Halvannan
format-spacing-double = Dobbel
format-stands-left = Til venstre
format-stands-center = I midten
format-stands-right = Til høgre

## The page.

format-page-custom = Ein annan storleik
# Sizes of a page shaped as a screen, as a presentation has them.
format-page-screen-16-9 = Skjerm 16:9
format-page-screen-4-3 = Skjerm 4:3
# Every element begins a page; one with nothing under it stands on the page of the element it is under.
format-page-each-element = Kvart element på ei ny side
format-page-width = Breidd
format-page-height = Høgd
format-margins = Margar
format-margin-top = Øvst
format-margin-bottom = Nedst
format-margin-left = Venstre
format-margin-right = Høgre
# The arrangement of a page (record 0153): how it is divided into frames. Never "layout" or "template".
format-arrangement = Sideinndeling
format-arrangement-text = Berre teksten
format-arrangement-two-columns = To spalter
format-arrangement-three-columns = Tre spalter
format-arrangement-heading-over-one = Overskrift over éi
format-arrangement-heading-over-two = Overskrift over to
format-arrangement-heading-over-three = Overskrift over tre
format-arrangement-heading-over-six = Overskrift over seks
format-arrangement-picture-beside-words = Eit bilete ved sida av tekst
format-arrangement-whole-page = Eit bilete over heile sida
format-arrangement-no-heading = Inga ramme har overskrifta: namna blir ikkje skrivne ut på desse sidene.
# The name of an arrangement of one's own.
format-arrangement-name = Namn
format-arrangement-gap = Avstand mellom rammene
# What the kinds of document other than the PDF do with frames.
format-arrangement-elsewhere = Berre PDF-en held ei side innanfor plassen den har. Word, Writer og LaTeX set rammene side om side og lèt dei halde fram, nettsida som eit rutenett; e-boka og Markdown set det eine etter det andre.
# A frame of an arrangement, pressed in the drawing of the page.
format-frame-split-across = Del på tvers
format-frame-split-down = Del nedover
format-frame-join = Slå saman
format-frame-holds = Har
format-frame-heading = Overskrifta
format-frame-heading-and-next = Overskrifta og det neste
format-frame-next = Det neste
format-frame-item = Noko frå toppteksten
format-frame-item-which = Kva
format-frame-too-much = Meir enn det er plass til
format-frame-runs-on = Held fram på neste side
format-frame-not-shown = Blir ikkje vist
format-frame-smaller = Blir gjort mindre så det får plass
format-frame-stands = Kvar det står
format-frame-top = Øvst
format-frame-middle = I midten
format-frame-foot = Nedst
# Of frames side by side: the text runs from one into the next, as columns.
format-frame-runs-across = Teksten går frå den eine til den neste
format-lengths-hint = Lengder blir skrivne med eining: 2,5cm, 1in, 25mm, 12pt.
## Numbers belong to what they number (ADR 0041): the lines one numbers
## are shown as the layout says where they do not say otherwise; the lines
## of the page are the layout's alone.
format-verse-every = Vis eit nummer kvar
format-verse-side = Numra på
format-side-left = Venstre
format-side-right = Høgre
format-numbers-page = Linjene på sida
format-line-numbers = Nummerer linjene

## Type and spacing, and paragraphs.

format-typeface = Skrift
format-colour = Farge
format-colour-automatic = Automatisk
format-hyphenate = Del ord ved linjeslutt
format-indent-first = Òg etter ei overskrift
format-space-between = Luft mellom avsnitta
format-italics = Kursiv blir sett
format-italics-italic = Som kursiv
format-italics-underline = Understreka, slik maskinskrivne manuskript hadde det
format-refmarks = Referansemerke blir sette
format-refmarks-raised = Små og heva i linja
format-refmarks-margin = I margen ved sida av linja si

## Headings.

format-numbered = Nummererte
format-level = Nivå { $number }
# What a level of headings is, in short, beside its number: "14 pt, bold, centred".
format-level-size = { $size } pt
format-level-bold = feit
format-level-italic = kursiv
format-level-capitals = store bokstavar
format-level-small-caps = kapitélar
format-level-centred = midtstilt
format-level-right = høgre
format-level-run-in = går inn i teksten
format-level-indent = Rykt inn som eit avsnitt
# Whether the names of the elements of a level are printed as headings; an element can say otherwise of its own.
format-level-printed = Namna blir skrivne ut
format-level-begins-text = I teksten
format-level-begins-page = På ny side
format-level-begins-right-page = På ei høgreside
format-level-right-page-said = på ei høgreside
format-level-numbering = Nummerering
format-level-numbering-as-above = Som nivået over
format-level-numbering-none = Ingen
format-level-numbering-arabic = 1, 2, 3
format-level-numbering-alpha = A, B, C
format-level-numbering-alpha-lower = a, b, c
format-level-numbering-roman = I, II, III
format-level-numbering-roman-lower = i, ii, iii
format-level-counted = Teljing
format-level-counted-under = Under nivået over
format-level-counted-through = Gjennom heile dokumentet
format-level-counted-through-said = talt gjennom heile dokumentet
# How a level is numbered, said among its look: "numbered I, II, III".
format-level-numbered-as = nummerert { $style }
format-level-not-numbered = ikkje nummerert
format-level-new-page-said = på ny side
format-space-before = Luft før
format-space-after = Luft etter
format-level-add = Eit djupare nivå
format-level-remove = Fjern det djupaste

## The title and the abstract.

format-title-authors = Forfattarar
format-title-affiliations = Tilknytinga deira
format-title-date = Dato
format-title-abstract = Samandrag og nøkkelord
format-title-abstract-label = Overskrift over samandraget
format-title-keywords-label = Ord framfor nøkkelorda

## Quotations, notes and the bibliography.

format-quote-from-words = Frå så mange ord
format-quote-from-lines = Eller så mange linjer
format-notes-kind = Notane står
format-notes-footnotes = Nedst på sida
format-notes-endnotes = Til slutt i teksten
format-notes-title = Overskrift over notane
format-bibliography-title = Overskrift
format-bibliography-new-page = Byrjar på ny side
format-bibliography-hanging-indent = Hengande innrykk
format-bibliography-entry-spacing = Luft mellom oppføringane

## The kinds of paragraph and of words: how each differs from the kind it
## is based on. The rows are those of the dialog for a kind of one's own
## too; what is not said is as the base has it.

format-kind-based-on = byggjer på { $base }
# Of the kind Text, which the parts for type and paragraphs set.
format-kind-text-note = sett under Skrift og Avsnitt
# At the right of a kind's line where this layout says nothing of it.
format-kind-as-base = som grunnlaget
format-kind-resolved = Slik det blir: { $look }
format-kind-resolved-nothing = Slik det blir: som teksten rundt
format-kind-resolved-failed = Korleis det blir, lét seg ikkje rekne ut: { $reason }
format-as-the-base = Som grunnlaget
# "As the base", with what the base comes to: "As the base (Yes)", "As the base (11 pt)".
format-as-the-base-is = Som grunnlaget ({ $value })
format-as-the-text-is = Som teksten ({ $value })
# In an empty field for a size, in the place of its number.
format-as-the-base-blank = som grunnlaget
format-yes = Ja
format-no = Nei
format-underline = Understreka
format-equal-width = Bokstavar med lik breidd
format-equal-width-hint = Slik kode blir sett
format-indent-left = Innrykk til venstre
format-indent-right = Innrykk til høgre
format-first-line = Første linje
format-first-line-hint = Kor langt inn den byrjar, utover resten
format-keep-with-next = Blir halde saman med det neste
format-keep-with-next-hint = Blir ikkje ståande åleine nedst på ei side
format-new-page = Byrjar på ny side
format-break-text = Det som står i eit skilje
format-break-text-hint = * * * der ingenting er sagt; # for eit manuskript
# What a look says, in short, on the line of its kind: "10 pt, italic, centred".
format-look-not-bold = ikkje feit
format-look-not-italic = ikkje kursiv
format-look-underlined = understreka
format-look-not-underlined = ikkje understreka
format-look-as-written = som skrive
format-look-left = venstre
format-look-justified = blokkjustert
format-look-indent-left = { $length } inn frå venstre
format-look-indent-right = { $length } inn frå høgre
format-look-first-line = første linje { $length }
format-look-space-before = { $length } før
format-look-space-after = { $length } etter
format-look-line-spacing = avstand { $spacing }
format-look-equal-width = bokstavar med lik breidd
format-look-not-equal-width = bokstavar med ulik breidd
format-look-kept = halde saman med det neste
format-look-not-kept = ikkje halde saman med det neste
format-look-no-new-page = ikkje ny side
format-look-text = «{ $text }» i eit skilje

## Figures and tables, which are told alike. The kind is figure or table: where
## English has the same words for both, another language may not (the caption
## of a figure and of a table can have different names).

format-figures = Figurar
format-tables = Tabellar
format-captioned-called = { $kind ->
    [figure] Ein figur blir kalla
   *[table] Ein tabell blir kalla
}
format-captioned-reference = Der teksten viser til den
format-captioned-label-bold = Ordet og nummeret i feit skrift
format-captioned-label-italic = Ordet og nummeret i kursiv
format-captioned-between = { $kind ->
    [figure] Mellom nummeret og biletteksten
   *[table] Mellom nummeret og tabellteksten
}
# What stands between the number and the caption; called is the word and number, "Figure 1".
format-between-stop = { $kind ->
    [figure] Punktum ({ $called }. Bilettekst)
   *[table] Punktum ({ $called }. Tabelltekst)
}
format-between-colon = { $kind ->
    [figure] Kolon ({ $called }: Bilettekst)
   *[table] Kolon ({ $called }: Tabelltekst)
}
format-between-line = { $kind ->
    [figure] Biletteksten på eiga linje
   *[table] Tabellteksten på eiga linje
}
format-between-other = Anna …
format-captioned-separator = Det som står mellom dei
format-captioned-own-line = { $kind ->
    [figure] Så biletteksten på eiga linje
   *[table] Så tabellteksten på eiga linje
}
format-caption = { $kind ->
    [figure] Bilettekst
   *[table] Tabelltekst
}
format-caption-stands = { $kind ->
    [figure] Biletteksten står
   *[table] Tabellteksten står
}
format-caption-below = { $kind ->
    [figure] Under biletet
   *[table] Under tabellen
}
format-caption-above = { $kind ->
    [figure] Over biletet
   *[table] Over tabellen
}
format-captioned-where = { $kind ->
    [figure] Kvar figurane står
   *[table] Kvar tabellane står
}
format-captioned-stand = { $kind ->
    [figure] Figurane står
   *[table] Tabellane står
}
format-captioned-wrap = Teksten flyt rundt dei
format-captioned-placement = I dokumentet
format-captioned-in-text = I teksten
format-captioned-at-end = Samla til slutt
format-captioned-end-title = { $kind ->
    [figure] Overskrift over figurane
   *[table] Overskrift over tabellane
}
# What is left in the text where a figure or table gathered at the end belongs.
format-captioned-placeholder = Linje som blir ståande i teksten
format-captioned-placeholder-missing = Den må innehalde {"{}"}, der ordet og nummeret skal stå
format-table-rules = Linjer
format-table-rules-horizontal = Over, under og under overskriftene
format-table-rules-grid = Rundt kvar celle
format-table-rules-none = Ingen
format-table-header-bold = Overskrifter i feit skrift
format-equations = Likningar
format-equations-stand = Likningane står
format-equations-before = Framfor nummeret
format-equations-after = Etter nummeret

## Page numbers and the running head.

format-page-numbers = Sidetal
format-page-numbers-show = Sidene blir nummererte
format-page-numbering = Forma på tala
format-number-arabic = 1, 2, 3
format-number-roman = I, II, III
format-number-roman-lower = i, ii, iii
format-number-letters = A, B, C
format-number-letters-lower = a, b, c
format-page-restart = Byrjar å telje sidene på nytt her
format-margin-header = Topptekst
format-margin-footer = Botntekst
format-margin-shown = Blir vist
format-margin-first-page = Òg på første side
format-margin-openers = Òg på sidene der eit kapittel eller ein del byrjar
format-margin-alternate = Ulik på venstre- og høgresider
format-margin-right-pages = På høgresider
format-margin-left-pages = På venstresider
format-margin-place-left = Venstre
format-margin-place-center = Midten
format-margin-place-right = Høgre
format-margin-add = Legg til …
# Said of an item in a place of the header or the footer.
format-margin-remove = Ta bort { $item }
format-margin-separator = Mellom det som står
format-margin-text-placeholder = Dine eigne ord
format-item-page-number = Sidetal
format-item-title = Tittel
format-item-subtitle = Undertittel
format-item-author = Forfattar
format-item-chapter = Kapittel
format-item-date = Dato
format-item-text = Eigne ord

## About the layout: where its requirements are from.

# The date the source was read on.
format-source-read = Lesen { $date }.
format-source-high = Verdiane er kjelda sine.
format-source-medium = Kjelda kunne berre lesast delvis eller i ei tidlegare utgåve: sjekk det som tyder noko for deg.
format-source-low = Lite kunne stadfestast: sjå verdiane som eit utgangspunkt.

## Fewer words, stage 3: the rows of Look in plain words.

format-level-begins-paragraph = Byrjar avsnittet
format-level-placement = Plassering
format-title-include = Ta med
format-title-formatting = Formatering
format-title-printed = Tittelen blir skriven ut
format-title-anonymize = Anonymiser tittelsida
format-part-own-page = På ei eiga side
format-table-inside = Inne i tabellen

## Fewer words, stage 4: the two lengths of paragraphs, and the warning of long quotations.

format-indent-first-line = Innrykk i første linje
format-quote-warn = Varsle om lange sitat i løpande tekst

## The contributors, stage 3: the lines of the editors and the translators on the front page, and their items.

format-title-roles = Redaktørar og omsetjarar
format-item-editor = Redaktør
format-item-translator = Omsetjar

## The numbering of lines, stage 2: the side of the annotations of lines.
format-verse-annotations = Merknadene på
format-verse-annotations-other = Motsett side av numra

## Where a line begins, stage 4: the step of an indent.
format-indent-step = Innrykkstrinn

# The distance of the numbers and the annotations from the text (docs/plans/the-distance-of-numbers-and-annotations.md).
format-verse-numbers-gap = Numra frå teksten
format-verse-annotations-gap = Merknadene frå teksten
# A picture numbered only where Look says so (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 1).
format-figures-numbered = Nummerer bilete, som «Figur 1»
format-tables-numbered = Nummerer tabellar, som «Tabell 1»

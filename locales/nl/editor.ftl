# The editor of texts: the tools for writing, citations and notes.
# See locales/README.md.

## The marks and the kinds of paragraph, in the bar over a selection and in
## the tools over the text.

editor-writing = Schrijven
editor-italic = Cursief
editor-bold = Vet
editor-small-capitals = Klein kapitaal
editor-superscript = Superscript
editor-subscript = Subscript
editor-struck = Doorgehaald
editor-quotation = Citaat
editor-list = Lijst
editor-text = Tekst
editor-numbered-list = Genummerde lijst
editor-verse = Vers
editor-speaker = Spreker
editor-direction = Regieaanwijzing
editor-attribution = Bronvermelding
editor-epigraph = Motto
editor-headword = Lemma
editor-gloss = Verklaring
editor-code = Code
editor-break = Scheiding
editor-draft = Kladnotitie
editor-foreign = Anderstalige woorden
editor-title-of-work = Titel van een werk
editor-term = Term
editor-mention = Vermelding
editor-highlight = Markering
editor-underline = Onderstreept
editor-code-words = Code in de regel
editor-scene = Scènekop
editor-action = Actie
editor-character = Personage
editor-dialogue = Dialoog
editor-parenthetical = Aanwijzing
editor-transition = Overgang
editor-comment = Opmerking
editor-parallel = Twee teksten naast elkaar
editor-paragraph-kind = Soort alinea
# Said of the button that shows the kind of paragraph the cursor is in.
editor-paragraph-kind-now = Soort alinea: { $kind }

## The kind menu: the kinds in hand, the whole catalogue under "More…", and
## the format that sets them at its foot. The words menu, with the kinds of
## words. And a kind of the writer's own, in its dialog.

editor-kinds-make = Een soort maken…
editor-kinds-change-own = Een eigen soort wijzigen…
editor-words-make = Een soort woorden maken…
# What a kind of words is based on when it is based on no kind in particular.
editor-plain-words = Gewone woorden
editor-own-kind-new = Een eigen soort
editor-own-kind-change = De soort wijzigen
editor-own-kind-name = Naam
editor-own-kind-name-taken = Er is al een soort met die naam.
editor-own-kind-based-on = Gebaseerd op
editor-own-kind-look = Waarin ze verschilt
editor-own-kind-create = Aanmaken
editor-own-kind-delete-title = De soort ‘{ $name }’ wissen?
editor-own-kind-delete-message = { $count ->
    [0] Er is geen tekst van deze soort.
    [one] Wat ervan in één element staat, blijft zoals het is, en wordt in documenten als tekst gezet.
   *[other] Wat ervan in { $count } elementen staat, blijft zoals het is, en wordt in documenten als tekst gezet.
}

## Citing, notes, and what is put into the text.

editor-note = Noot
editor-insert = Invoegen
editor-equation = Vergelijking
editor-table = Tabel…
editor-table-file = Tabel uit een bestand…
editor-formula = Formule
editor-pointer = Kruisverwijzing…
# What a picture that was pasted without a name of its own is called in the store of pictures.
editor-pasted-picture = afbeelding

## Choosing a work to cite.

editor-picker = Kies een referentie
editor-picker-placeholder = Citeren: auteur, titel, jaar
editor-picker-search = Referenties zoeken
editor-picker-results = Referenties
editor-picker-in-project = In dit project
editor-picker-recent = Onlangs toegevoegd
editor-picker-empty = Je bibliotheek is leeg.
editor-picker-no-match = Niets in je bibliotheek bevat deze woorden.
editor-picker-type = Typ om in je bibliotheek te zoeken.
editor-picker-new = Nieuwe referentie…
editor-picker-import = Importeren…

## A citation, and each work in it.

editor-citation = Verwijzing
editor-citation-add = Een werk toevoegen
editor-citation-add-purpose = Een werk aan de verwijzing toevoegen
editor-citation-in-text = Auteur in de tekst: Nagy (1979)
editor-citation-remove = De verwijzing verwijderen
editor-citation-split = De woorden van de verwijzing scheiden
editor-citation-split-hint = De woorden ervoor en erna worden tekst van de regel, en elk werk een eigen verwijzing, met zijn pagina en niets anders
editor-citation-not-in-library = Deze referentie staat niet in je bibliotheek.
editor-citation-edit-reference = De referentie bewerken
editor-citation-before = Ervoor
editor-citation-after = Erna
editor-citation-locator-kind = Soort vindplaats
editor-citation-suppress-author = De auteur wordt in mijn zin genoemd: geef alleen het jaar
editor-citation-remove-work = Dit werk verwijderen
# Stands in the text in place of a citation of a work that is in neither the library nor the project.
editor-citation-missing = [referentie niet gevonden]
# Stands in the text in place of a citation of no work.
editor-citation-empty = (verwijzing)

## The kinds of place in a work a citation can point to, as the menu of a
## citation names them.

editor-locator-page = Pagina
editor-locator-chapter = Hoofdstuk
editor-locator-section = Paragraaf
editor-locator-paragraph = Alinea
editor-locator-line = Regel
editor-locator-verse = Vers
editor-locator-book = Boek
editor-locator-volume = Deel
editor-locator-part = Gedeelte
editor-locator-column = Kolom
editor-locator-folio = Folio
editor-locator-figure = Figuur
editor-locator-note = Noot
editor-locator-number = Nummer
editor-locator-sub-verbo = Sub verbo

## A note, in the panel it is written in.

# The number is that of the note, or a letter for a note that stands in a place of its own.
editor-note-numbered = Noot { $number }
editor-note-place = Waar de noot staat
editor-note-place-foot = Onderaan de pagina
editor-note-place-end = Aan het eind van de tekst
editor-note-placeholder = De tekst van de noot

## Utseendet til et dokument, på ett sted: kolonnen i ombrekkingspanelet
## der alt som avgjør hvordan sidene ser ut, stilles inn.

look-title = Utseende
look-between = Mellom sidene og utseendet til dokumentet
look-whole = Det som gir utseendet

look-edit = Rediger utseende
look-scope = Disse endringene gjelder for
# Alt som brekkes om, ved navnet på elementet ombrekkingen begynner ved.
look-scope-document = Alt som brekkes om: { $name }
# Bare ett element under det, ved navnet.
look-scope-only = Bare { $name }
look-pointed-whole = I alt som brekkes om
look-pointed-only = I «{ $name }» og det som står under

look-changed-here = Endret her
look-changed-in = Endret i «{ $name }»
look-reset = Tilbakestill

look-search = Finn en innstilling: skrift, marger, sidetall …
look-search-nothing = Ingen innstilling har disse ordene.
look-sections = Delene av utseendet
look-show-everything = Vis alt

look-section-page = Side
look-section-type = Skrift
look-section-paragraphs = Avsnitt
look-section-headings = Overskrifter
look-section-notes = Noter og kildehenvisninger
look-section-figures = Figurer og tabeller

look-kinds-in-use = I dette dokumentet
look-heading-levels = Overskriftsnivåer
look-first-type-size = Skriftstørrelse
look-first-page-size = Sidestørrelse
look-first-headings-numbered = Overskriftene er nummerert
look-at-citations = Kildehenvisninger
look-at-bibliography = Litteraturliste

## Dokumentets deler, en del av Utseende: delene som står i dokumentet,
## de programmet lager selv og slagene elementer som får en egen plass, i den
## rekkefølgen de står, og hva som kreves. Det som endres der, holdes som
## dokumentets egne endringer.

look-parts-add-a-part = Legg til en del
look-parts-put-into = Legg inn i «{ $name }» …
look-parts-look = Slik den ser ut
# Ved en del mens en egen dokumenttype redigeres: tar den ut av delene typen foreslår.
look-parts-take-out = Ta ut av «{ $name }»
look-contents-kinds-doubled = Bare det første brukes
look-contents-limit-words = Ord i teksten, høyst
look-contents-limit-abstract-words = Ord i sammendraget, høyst
look-contents-limit-keywords = Nøkkelord, høyst
look-contents-requirements-note = Hva grensene teller: { $note }

look-style = Referansestil
look-style-change = Endre denne referansestilen …

# The groups of the fonts to choose from.
look-fonts-document = I det som brekkes om
look-fonts-project = Andre steder i dokumentet
look-fonts-all = Alle skrifter

## The sides, the panes and the bars, stage 2: the typesetting pane, the document pane, Document properties.

look-document-type = Dokumenttype …
look-hide = Skjul utseendet

## Fewer words, stage 3: the parts and the headings of Look in plain words.

look-section-line-numbers = Linjenummer
look-section-type-parts = Deler
look-at-quotations-warning = Sitater
look-at-paragraph-kinds = Avsnittstyper
look-at-words-kinds = Ordtyper
look-type-requirements = Dokumenttypens krav

## Stage 4 of the settings, the zoom and the keys of the kinds: the key of a kind, Ctrl+Alt and a digit, as the document type gives it.
look-kind-key = Tast
look-kind-key-none = Ingen
# A digit another kind has: choosing it here leaves that kind without.
look-kind-key-taken = { $keys }, nå { $kind }

## Ett skjema (planen fra 2026-11-22, trinn 2): øverst i Utseende står det dokumentet
## setter annerledes enn typen, og den siste delen er dokumenttypen.

look-changes-here = { $count ->
    [one] { $count } endring her
   *[other] { $count } endringer her
  }
look-save-to = Lagre i «{ $name }»
look-save-as = Lagre som dokumenttype …
look-save = Lagre
look-type-name = Navnet på dokumenttypen
look-editing = Redigerer dokumenttypen «{ $name }»
look-done = Ferdig
look-section-document-type = Dokumenttype
# Takes what another document type comes to into the document, as its own changes.
look-as-in = Utseende som i…
look-changed-list = Endret her

look-type-field-name = Navn
look-type-description = Beskrivelse
look-type-passage-kinds = Avsnitts- og ordslag som tilbys først
look-type-exported-as = Eksporteres som
look-type-delete = Slett denne dokumenttypen …
look-type-held = { $name } (lagret i dokumentet)

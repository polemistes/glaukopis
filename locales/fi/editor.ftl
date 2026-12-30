# The editor of texts: the tools for writing, citations and notes.
# See locales/README.md.

## The marks and the kinds of paragraph, in the bar over a selection and in
## the tools over the text.

editor-writing = Kirjoittaminen
editor-italic = Kursiivi
editor-bold = Lihavointi
editor-small-capitals = Kapiteelit
editor-superscript = Yläindeksi
editor-subscript = Alaindeksi
editor-struck = Yliviivaus
editor-quotation = Lainaus
editor-list = Luettelo
editor-text = Teksti
editor-numbered-list = Numeroitu luettelo
editor-todo = Tehtävä
editor-caption = Kuvateksti
editor-table-caption = Taulukkoteksti
editor-verse = Säkeet
editor-speaker = Puhuja
editor-direction = Näyttämöohje

## The name of the kind at the left of paragraphs of one kind standing together (a
## run); its menu says what is said of them.
editor-run-select = Valitse nämä kappaleet
editor-run-to-text = Muuta tekstiksi
editor-attribution = Lainauksen lähde
editor-epigraph = Motto
editor-headword = Hakusana
editor-gloss = Selite
editor-code = Koodi
editor-break = Katko
editor-draft = Luonnosmerkintä
editor-foreign = Vieraskieliset sanat
editor-title-of-work = Teoksen nimi
editor-term = Termi
editor-mention = Maininta
editor-caption-number = Kuvatekstin numero
editor-highlight = Korostus
editor-underline = Alleviivaus
editor-code-words = Koodi rivillä
editor-scene = Kohtausotsikko
editor-action = Toiminta
editor-character = Henkilö
editor-dialogue = Vuoropuhelu
editor-parenthetical = Parenteesi
editor-transition = Siirtymä
editor-comment = Kommentti
editor-parallel = Kaksi tekstiä rinnakkain
# It was pasted in a cell of a table, or in one of two texts side by side. Of an image, a table or an equation it is said by name: figures-cannot-stand.
editor-copied-cannot-stand = Kopioitu ei voi olla tässä
# The same of what was dragged there.
editor-dragged-cannot-stand = Vedetty ei voi olla tässä
editor-tab = Sarkain
editor-page-break = Sivunvaihto
editor-column-break = Palstanvaihto
editor-paragraph-kind = Kappalelaji
# Said of the button that shows the kind of paragraph the cursor is in.
editor-paragraph-kind-now = Kappalelaji: { $kind }

## The menus of the kinds of paragraph and of words: those of the document, and under them those
## of the other document types, by type. And a kind of the writer's own, in its dialog.

# A submenu with the document types that have kinds which the document lacks, each with those.
editor-kinds-of-types = Muut asiakirjatyypit
editor-kinds-mixed = Useita
editor-kinds-make = Tee laji…
editor-kinds-change-own = Muuta omaa lajia…
# A submenu of the kinds: each opens everything that can be said of how that kind looks, on the pages.
editor-kinds-look = Ulkoasu
editor-words-make = Tee sanojen laji…
# What a kind of words is based on when it is based on no kind in particular.
editor-plain-words = Tavalliset sanat
# The language of a passage, from a word to many paragraphs: it has no look of its own.
editor-language = Kieli
editor-language-of-text = Tekstin oma kieli
editor-language-other = Muu kieli…
editor-language-other-title = Katkelman kieli
editor-language-tag = Kielitunniste
editor-language-no-tag = Se ei ole kielitunniste: tunniste on esimerkiksi ”grc”, ”la” tai ”de-CH”.
editor-language-unnamed = Kieli, jolle järjestelmällä ei ole nimeä: tunniste säilyy niin kuin se on kirjoitettu.
editor-language-suggested = Usein lainattuja kieliä
editor-own-kind-new = Oma laji
editor-own-kind-change = Muuta lajia
editor-own-kind-name = Nimi
editor-own-kind-name-taken = Samanniminen laji on jo olemassa.
editor-own-kind-based-on = Pohjana
editor-own-kind-look = Ulkoasu
# Of a kind: the words that a paragraph which is given it gets at its start ("Theorem 3."); its key, Ctrl+Alt and a digit; whether it is printed, or a note to oneself; whether every space and sign of it stays as it is typed; and whether it stands in the menu Paragraph kind, and in the menu Words kind.
editor-kind-begins = Alkaa sanoilla
    .also = selite, numero, etuliite, juokseva numero
editor-kind-key = Näppäin
    .also = pikanäppäin, näppäimistö
editor-kind-printed = Tulostetaan
    .also = huomautus, luonnos, piilotettu
editor-kind-as-written = Säilyy kuten kirjoitettu
    .also = koodi, sellaisenaan, välilyönnit
editor-kind-menu = Kappalelajien valikko
editor-kind-words-menu = Sanojen lajien valikko
editor-own-kind-create = Luo
editor-own-kind-delete-title = Poistetaanko laji ”{ $name }”?
editor-own-kind-delete-message = { $count ->
    [0] Mikään teksti ei ole tätä lajia.
    [one] Yhdessä elementissä on tätä lajia: se säilyy ennallaan ja ladotaan asiakirjoissa tekstinä.
   *[other] { $count } elementissä on tätä lajia: se säilyy ennallaan ja ladotaan asiakirjoissa tekstinä.
}

## Citing, notes, and what is put into the text.

editor-note = Viite
editor-insert = Lisää
editor-insert-part = Osa
editor-spelling-checked = Oikeinkirjoitus · tarkistetaan kirjoittaessa
editor-spelling-unchecked = Oikeinkirjoitus · ei tarkisteta
editor-equation = Yhtälö
editor-table = Taulukko…
editor-table-file = Taulukko tiedostosta…
editor-formula = Kaava
editor-pointer = Ristiviittaus…
editor-target = Ristiviittauksen kohde
# Puts the next number of a numbering at the cursor: one of the places in the text that a numbering numbers.
editor-number = Numero
# Turned on, each press in the text puts the next number there.
editor-place-numbers = Sijoita numeroita
# Where a number that was typed in the text is selected: finds all that are typed like it, and makes numbers of a numbering of them.
editor-numbers-like-this = Tee kaikista tällaisista numeroita…
# The window of that: which numbering they become numbers of, one that is there or a new one, and of a new one to which element it belongs.
editor-like-title = Tee kaikista tällaisista numeroita
editor-like-numbering = Numerointi
editor-like-new = Uusi
editor-like-belongs = Kuuluu elementtiin
editor-like-found = { $count ->
    [one] Löytyi yksi
   *[other] Löytyi { $count }
}
# Ticks all that were found, or none of them.
editor-like-all = Kaikki
editor-like-none = Ei mitään
# Beside a number that does not come after those before it, as a year among the numbers of verses.
editor-like-not-in-order = Ei järjestyksessä
editor-like-make = { $count ->
    [one] Tee yksi numero
   *[other] Tee { $count } numeroa
}
# Seen while Place numbers is on: the name of the numbering, and the number that the next press puts.
editor-placing = { $name }: { $number }
# What a picture that was pasted without a name of its own is called in the store of pictures.
editor-pasted-picture = kuva

## Choosing a work to cite.

editor-picker = Valitse lähde
editor-picker-placeholder = Viittaa: kirjoittaja, nimeke, vuosi
editor-picker-search = Etsi lähteistä
editor-picker-results = Lähteet
editor-picker-in-project = Tässä asiakirjassa
editor-picker-recent = Viimeksi lisätyt
editor-picker-empty = Sinulla ei ole vielä lähteitä.
editor-picker-no-match = Näitä sanoja ei ole missään lähteessäsi.
editor-picker-type = Etsi lähteistäsi kirjoittamalla.
editor-picker-new = Uusi lähde…
editor-picker-import = Tuo…

## A citation, and each work in it.

editor-citation = Lähdeviite
editor-citation-add = Lisää teos
editor-citation-add-purpose = Lisää teos lähdeviitteeseen
editor-citation-in-text = Kirjoittaja tekstissä: Nagy (1979)
editor-citation-remove = Poista lähdeviite
# Copying the citation as the reference style of its document writes it.
editor-citation-copy = Kopioi lähdeviite
editor-citation-split = Jaa lähdeviite
editor-citation-split-hint = Edellä ja jäljessä olevista sanoista tulee rivin tekstiä, ja kustakin teoksesta oma lähdeviite, jossa on vain sen sivu
editor-citation-not-in-library = Sinulla ei ole tätä lähdettä.
editor-citation-edit-reference = Muokkaa lähdettä
editor-citation-before = Edellä
editor-citation-after = Jäljessä
editor-citation-locator-kind = Sijainti
editor-citation-suppress-author = Jätä kirjoittaja pois
editor-citation-remove-work = Poista tämä teos
# A reference was dropped where a citation cannot stand, and the cursor is in no such place either.
editor-citation-no-place = Lähdeviite ei voi olla siinä
# The document keeps a copy of every reference it cites; this one could not be read from the library.
editor-reference-not-kept = Lähdettä ei voitu säilyttää asiakirjan mukana
# Stands in the text in place of a citation of a work that is in neither the library nor the document.
editor-citation-missing = [lähdettä ei löytynyt]
# Stands in the text in place of a citation of no work.
editor-citation-empty = (lähdeviite)

## The kinds of place in a work a citation can point to, as the menu of a
## citation names them.

editor-locator-page = Sivu
editor-locator-chapter = Luku
editor-locator-section = Jakso
editor-locator-paragraph = Kappale
editor-locator-line = Rivi
editor-locator-verse = Säe
editor-locator-book = Kirja
editor-locator-volume = Nide
editor-locator-part = Osa
editor-locator-column = Palsta
editor-locator-folio = Folio
editor-locator-figure = Kuva
editor-locator-note = Viite
editor-locator-number = Numero
editor-locator-sub-verbo = Hakusana

## A note, in the panel it is written in.

# The number is that of the note, or a letter for a note that stands in a place of its own.
editor-note-numbered = Viite { $number }
editor-note-place = Sijoittelu
editor-note-place-format = Kuten asiakirjatyypissä
editor-note-place-foot = Sivun alareunassa
editor-note-place-end = Tekstin lopussa
editor-note-placeholder = Viitteen teksti

## Stage 3 of the sides, the panes and the bars (agent "bars")
editor-words-kind = Sanojen laji
editor-words-kind-now = Sanojen laji: { $kind }
editor-marks = Merkinnät
# The button of the row of tools over a phone's keyboard that holds, as submenus, the menus the row has no room for: Words kind, Marks, Highlight colour, Insert.
editor-more = Muut toiminnot
editor-marks-shown = Muotoilumerkit
editor-breaks = Vaihdot ja välit
# The heading over the two choices of what the Enter key makes in a text: a break between paragraphs, or a break of the line within the paragraph.
editor-enter-key = Enter-näppäin
editor-enter-paragraph = Kappaleenvaihto
editor-enter-line = Rivinvaihto
editor-image = Kuva
# A name or a number that follows what it says: a menu of those there are.
editor-field = Kenttä

## The words beside a line, in the margin across from the numbers

editor-annotation = Reunamerkintä
# In the right-click menu of the text.
editor-annotation-item = Reunamerkintä…
# Its field, named by the margin that it stands in.
editor-annotation-right = Oikea marginaali
editor-annotation-left = Vasen marginaali

## Where a line begins, and the step (stage 4 of the contributors and the lines)
# In the right-click menu of the text, with a check while the line the cursor is in does so.
editor-line-continues = Alkaa siitä, mihin edellinen rivi päättyi

# In the right-click menu of the text, in a point of a numbered list, with a check where the list is counted from 1 there.
editor-list-begin-again = Aloita tästä alusta

# Read aloud of what is seen in the margin where a numbering is started and stopped, with the formatting marks. { $name } is the name of the numbering.
editor-numbering-start = Numerointi { $name } alkaa
editor-numbering-stop = Numerointi { $name } päättyy

## The ground of words, a highlight with a choice of colours (record 0116): a tool in the bar of a text, and under Marks. The name of it is editor-highlight, above. It goes into every document.

# In the menu of colours for a highlight: takes the highlight away.
editor-highlight-none = Ei mitään
# The colours of that menu, those of marker pens, by their plain names.
editor-highlight-yellow = Keltainen
editor-highlight-green = Vihreä
editor-highlight-blue = Sininen
editor-highlight-pink = Vaaleanpunainen
editor-highlight-orange = Oranssi
editor-highlight-purple = Violetti
editor-highlight-grey = Harmaa
# The last entry of that menu: opens the system's own window for choosing any colour.
editor-highlight-other = Lisää värejä…
# The button in the bar of a text that opens that menu of colours.
editor-highlight-colour = Korostusväri

## The menu of spelling in the row of writing tools (record 0170), and the dialog of the document's language.
editor-language-document-title = Asiakirjan kieli

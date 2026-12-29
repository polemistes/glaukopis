# The editor of texts: the tools for writing, citations and notes.
# See locales/README.md.

## The marks and the kinds of paragraph, in the bar over a selection and in
## the tools over the text.

editor-writing = Písanie
editor-italic = Kurzíva
editor-bold = Tučné
editor-small-capitals = Kapitálky
editor-superscript = Horný index
editor-subscript = Dolný index
editor-struck = Prečiarknuté
editor-quotation = Citát
editor-list = Zoznam
editor-text = Text
editor-numbered-list = Číslovaný zoznam
editor-verse = Verš
editor-speaker = Hovoriaci
editor-direction = Scénická poznámka
editor-attribution = Autor citátu
editor-epigraph = Epigraf
editor-headword = Heslo
editor-gloss = Výklad
editor-code = Kód
editor-break = Predel
editor-draft = Pracovná poznámka
editor-foreign = Cudzojazyčné slová
editor-title-of-work = Názov diela
editor-term = Termín
editor-mention = Zmienka
editor-highlight = Zvýraznenie
editor-underline = Podčiarknuté
editor-code-words = Kód v riadku
editor-scene = Nadpis scény
editor-action = Akcia
editor-character = Postava
editor-dialogue = Dialóg
editor-parenthetical = Poznámka v zátvorke
editor-transition = Prechod
editor-comment = Komentár
editor-parallel = Dva texty vedľa seba
editor-paragraph-kind = Druh odseku
# Said of the button that shows the kind of paragraph the cursor is in.
editor-paragraph-kind-now = Druh odseku: { $kind }

## The kind menu: the kinds in hand, the whole catalogue under "More…", and
## the format that sets them at its foot. The words menu, with the kinds of
## words. And a kind of the writer's own, in its dialog.

editor-kinds-make = Vytvoriť druh…
editor-kinds-change-own = Zmeniť vlastný druh…
editor-words-make = Vytvoriť druh slov…
# What a kind of words is based on when it is based on no kind in particular.
editor-plain-words = Obyčajné slová
editor-own-kind-new = Vlastný druh
editor-own-kind-change = Zmeniť druh
editor-own-kind-name = Názov
editor-own-kind-name-taken = Druh s týmto názvom už existuje.
editor-own-kind-based-on = Založený na
editor-own-kind-look = Čím sa líši
editor-own-kind-create = Vytvoriť
editor-own-kind-delete-title = Odstrániť druh „{ $name }“?
editor-own-kind-delete-message = { $count ->
    [0] Žiadny text ho nemá.
    [one] Čo ho má v jednom prvku, ostane, ako je, a v dokumentoch sa vysádza ako text.
    [few] Čo ho má v { $count } prvkoch, ostane, ako je, a v dokumentoch sa vysádza ako text.
   *[other] Čo ho má v { $count } prvkoch, ostane, ako je, a v dokumentoch sa vysádza ako text.
}

## Citing, notes, and what is put into the text.

editor-note = Poznámka
editor-insert = Vložiť
editor-equation = Rovnica
editor-table = Tabuľka…
editor-table-file = Tabuľka zo súboru…
editor-formula = Vzorec
editor-pointer = Odkaz…
# What a picture that was pasted without a name of its own is called in the store of pictures.
editor-pasted-picture = obrázok

## Choosing a work to cite.

editor-picker = Vyberte záznam
editor-picker-placeholder = Citovať: autor, názov, rok
editor-picker-search = Hľadať záznamy
editor-picker-results = Záznamy
editor-picker-in-project = V tomto projekte
editor-picker-recent = Nedávno pridané
editor-picker-empty = Vaša knižnica je prázdna.
editor-picker-no-match = Nič vo vašej knižnici neobsahuje tieto slová.
editor-picker-type = Píšte a hľadajte vo svojej knižnici.
editor-picker-new = Nový záznam…
editor-picker-import = Importovať…

## A citation, and each work in it.

editor-citation = Citácia
editor-citation-add = Pridať dielo
editor-citation-add-purpose = Pridať dielo do citácie
editor-citation-in-text = Autor v texte: Nagy (1979)
editor-citation-remove = Odstrániť citáciu
editor-citation-split = Oddeliť slová od citácie
editor-citation-split-hint = Slová pred a za sa stanú textom riadku a každé dielo vlastnou citáciou, len so svojou stranou a ničím iným
editor-citation-not-in-library = Tento záznam nie je vo vašej knižnici.
editor-citation-edit-reference = Upraviť záznam
editor-citation-before = Pred
editor-citation-after = Za
editor-citation-locator-kind = Druh miesta
editor-citation-suppress-author = Autora menujem vo svojej vete: uviesť len rok
editor-citation-remove-work = Odstrániť toto dielo
# Stands in the text in place of a citation of a work that is in neither the library nor the project.
editor-citation-missing = [záznam nenájdený]
# Stands in the text in place of a citation of no work.
editor-citation-empty = (citácia)

## The kinds of place in a work a citation can point to, as the menu of a
## citation names them.

editor-locator-page = Strana
editor-locator-chapter = Kapitola
editor-locator-section = Oddiel
editor-locator-paragraph = Odsek
editor-locator-line = Riadok
editor-locator-verse = Verš
editor-locator-book = Kniha
editor-locator-volume = Zväzok
editor-locator-part = Časť
editor-locator-column = Stĺpec
editor-locator-folio = Fólio
editor-locator-figure = Obrázok
editor-locator-note = Poznámka
editor-locator-number = Číslo
editor-locator-sub-verbo = Sub verbo

## A note, in the panel it is written in.

# The number is that of the note, or a letter for a note that stands in a place of its own.
editor-note-numbered = Poznámka { $number }
editor-note-place = Kde poznámka stojí
editor-note-place-foot = Pod čiarou
editor-note-place-end = Na konci textu
editor-note-placeholder = Text poznámky

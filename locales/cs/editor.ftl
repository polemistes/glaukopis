# The editor of texts: the tools for writing, citations and notes.
# See locales/README.md.

## The marks and the kinds of paragraph, in the bar over a selection and in
## the tools over the text.

editor-writing = Psaní
editor-italic = Kurzíva
editor-bold = Tučně
editor-small-capitals = Kapitálky
editor-superscript = Horní index
editor-subscript = Dolní index
editor-struck = Přeškrtnuté
editor-quotation = Citát
editor-list = Seznam
editor-text = Text
editor-numbered-list = Číslovaný seznam
editor-todo = Úkol
editor-caption = Popisek
editor-table-caption = Popisek tabulky
editor-verse = Verše
editor-speaker = Mluvčí
editor-direction = Scénická poznámka

## The name of the kind at the left of paragraphs of one kind standing together (a
## run); its menu says what is said of them.
editor-run-select = Vybrat tyto odstavce
editor-run-to-text = Změnit na text
editor-attribution = Autor citátu
editor-epigraph = Motto
editor-headword = Heslo
editor-gloss = Výklad
editor-code = Kód
editor-break = Předěl
editor-draft = Pracovní poznámka
editor-foreign = Cizojazyčná slova
editor-title-of-work = Název díla
editor-term = Termín
editor-mention = Zmínka
editor-caption-number = Číslo popisku
editor-highlight = Zvýraznění
editor-underline = Podtržené
editor-code-words = Kód v řádku
editor-scene = Nadpis scény
editor-action = Akce
editor-character = Postava
editor-dialogue = Dialog
editor-parenthetical = Poznámka v závorce
editor-transition = Přechod
editor-comment = Komentář
editor-parallel = Dva texty vedle sebe
# It was pasted in a cell of a table, or in one of two texts side by side. Of an image, a table or an equation it is said by name: figures-cannot-stand.
editor-copied-cannot-stand = Zkopírovaný obsah zde stát nemůže
# The same of what was dragged there.
editor-dragged-cannot-stand = Přetažený obsah zde stát nemůže
editor-tab = Tabulátor
editor-page-break = Konec stránky
editor-column-break = Konec sloupce
editor-paragraph-kind = Druh odstavce
# Said of the button that shows the kind of paragraph the cursor is in.
editor-paragraph-kind-now = Druh odstavce: { $kind }

## The menus of the kinds of paragraph and of words: those of the document, and under them those
## of the other document types, by type. And a kind of the writer's own, in its dialog.

# A submenu with the document types that have kinds which the document lacks, each with those.
editor-kinds-of-types = Jiné typy dokumentů
editor-kinds-mixed = Různé
editor-kinds-make = Vytvořit druh…
editor-kinds-change-own = Upravit vlastní druh…
# A submenu of the kinds: each opens everything that can be said of how that kind looks, on the pages.
editor-kinds-look = Vzhled
editor-words-make = Vytvořit druh slov…
# What a kind of words is based on when it is based on no kind in particular.
editor-plain-words = Prostá slova
# The language of a passage, from a word to many paragraphs: it has no look of its own.
editor-language = Jazyk
editor-language-of-text = Vlastní jazyk textu
editor-language-other = Jiný jazyk…
editor-language-other-title = Jazyk pasáže
editor-language-tag = Kód jazyka
editor-language-no-tag = To není kód jazyka: kód je například „grc“, „la“ nebo „de-CH“.
editor-language-unnamed = Jazyk, pro který systém nemá jméno: kód zůstane, jak je napsán.
editor-language-suggested = Často citované jazyky
editor-own-kind-new = Vlastní druh
editor-own-kind-change = Upravit druh
editor-own-kind-name = Název
editor-own-kind-name-taken = Druh s tímto názvem už existuje.
editor-own-kind-based-on = Založen na
editor-own-kind-look = Vzhled
# Of a kind: the words that a paragraph which is given it gets at its start ("Theorem 3."); its key, Ctrl+Alt and a digit; whether it is printed, or a note to oneself; whether every space and sign of it stays as it is typed; and whether it stands in the menu Paragraph kind, and in the menu Words kind.
editor-kind-begins = Na začátku
    .also = označení, číslo, předpona, pořadové číslo
editor-kind-key = Klávesa
    .also = zkratka, klávesnice
editor-kind-printed = Tiskne se
    .also = poznámka, koncept, skryté
editor-kind-as-written = Ponechat, jak je napsáno
    .also = kód, doslovně, mezery
editor-kind-menu = Nabídka Druh odstavce
editor-kind-words-menu = Nabídka Druh slov
editor-own-kind-create = Vytvořit
editor-own-kind-delete-title = Smazat druh „{ $name }“?
editor-own-kind-delete-message = { $count ->
    [0] Žádný text ho nemá.
    [one] Co je jím označeno v jednom prvku, zůstane, jak je, a v dokumentech se vysází jako text.
    [few] Co je jím označeno ve { $count } prvcích, zůstane, jak je, a v dokumentech se vysází jako text.
   *[other] Co je jím označeno v { $count } prvcích, zůstane, jak je, a v dokumentech se vysází jako text.
}

## Citing, notes, and what is put into the text.

editor-note = Poznámka
editor-insert = Vložit
editor-insert-part = Součást
editor-spelling-checked = Pravopis · kontroluje se při psaní
editor-spelling-unchecked = Pravopis · nekontroluje se
editor-equation = Rovnice
editor-table = Tabulka…
editor-table-file = Tabulka ze souboru…
editor-formula = Vzorec
editor-pointer = Křížový odkaz…
editor-target = Cíl křížového odkazu
# Puts the next number of a numbering at the cursor: one of the places in the text that a numbering numbers.
editor-number = Číslo
# Turned on, each press in the text puts the next number there.
editor-place-numbers = Umísťovat čísla
# Where a number that was typed in the text is selected: finds all that are typed like it, and makes numbers of a numbering of them.
editor-numbers-like-this = Udělat čísla ze všech podobných…
# The window of that: which numbering they become numbers of, one that is there or a new one, and of a new one to which element it belongs.
editor-like-title = Udělat čísla ze všech podobných
editor-like-numbering = Číslování
editor-like-new = Nové
editor-like-belongs = Patří k prvku
editor-like-found = { $count ->
    [one] Nalezeno jedno
    [few] Nalezena { $count }
   *[other] Nalezeno { $count }
}
# Ticks all that were found, or none of them.
editor-like-all = Vše
editor-like-none = Nic
# Beside a number that does not come after those before it, as a year among the numbers of verses.
editor-like-not-in-order = Mimo pořadí
editor-like-make = { $count ->
    [one] Udělat jedno číslo
    [few] Udělat { $count } čísla
   *[other] Udělat { $count } čísel
}
# Seen while Place numbers is on: the name of the numbering, and the number that the next press puts.
editor-placing = { $name }: { $number }
# What a picture that was pasted without a name of its own is called in the store of pictures.
editor-pasted-picture = obrazek

## Choosing a work to cite.

editor-picker = Vyberte záznam
editor-picker-placeholder = Citovat: autor, název, rok
editor-picker-search = Hledat záznamy
editor-picker-results = Záznamy
editor-picker-in-project = V tomto dokumentu
editor-picker-recent = Nedávno přidané
editor-picker-empty = Zatím nemáte žádné záznamy.
editor-picker-no-match = Žádný z vašich záznamů tato slova neobsahuje.
editor-picker-type = Pište a hledejte ve svých záznamech.
editor-picker-new = Nový záznam…
editor-picker-import = Importovat…

## A citation, and each work in it.

editor-citation = Citace
editor-citation-add = Přidat dílo
editor-citation-add-purpose = Přidat dílo do citace
editor-citation-in-text = Autor v textu: Nagy (1979)
editor-citation-remove = Odstranit citaci
# Copying the citation as the reference style of its document writes it.
editor-citation-copy = Kopírovat citaci
editor-citation-split = Rozdělit citaci
editor-citation-split-hint = Slova před a za se stanou textem řádku a každé dílo samostatnou citací, jen se svou stranou
editor-citation-not-in-library = Tento záznam nemáte.
editor-citation-edit-reference = Upravit záznam
editor-citation-before = Před
editor-citation-after = Za
editor-citation-locator-kind = Lokátor
editor-citation-suppress-author = Vynechat autora
editor-citation-remove-work = Odebrat toto dílo
# A reference was dropped where a citation cannot stand, and the cursor is in no such place either.
editor-citation-no-place = Tam citace stát nemůže
# The document keeps a copy of every reference it cites; this one could not be read from the library.
editor-reference-not-kept = Záznam nelze uchovat s dokumentem
# Stands in the text in place of a citation of a work that is in neither the library nor the document.
editor-citation-missing = [záznam nenalezen]
# Stands in the text in place of a citation of no work.
editor-citation-empty = (citace)

## The kinds of place in a work a citation can point to, as the menu of a
## citation names them.

editor-locator-page = Strana
editor-locator-chapter = Kapitola
editor-locator-section = Oddíl
editor-locator-paragraph = Odstavec
editor-locator-line = Řádek
editor-locator-verse = Verš
editor-locator-book = Kniha
editor-locator-volume = Svazek
editor-locator-part = Část
editor-locator-column = Sloupec
editor-locator-folio = Folio
editor-locator-figure = Obrázek
editor-locator-note = Poznámka
editor-locator-number = Číslo
editor-locator-sub-verbo = Sub verbo

## A note, in the panel it is written in.

# The number is that of the note, or a letter for a note that stands in a place of its own.
editor-note-numbered = Poznámka { $number }
editor-note-place = Umístění
editor-note-place-format = Podle typu dokumentu
editor-note-place-foot = Pod čarou
editor-note-place-end = Na konci textu
editor-note-placeholder = Text poznámky

## Stage 3 of the sides, the panes and the bars (agent "bars")
editor-words-kind = Druh slov
editor-words-kind-now = Druh slov: { $kind }
editor-marks = Vyznačení
# The button of the row of tools over a phone's keyboard that holds, as submenus, the menus the row has no room for: Words kind, Marks, Highlight colour, Insert.
editor-more = Další
editor-marks-shown = Formátovací značky
editor-breaks = Zalomení a mezery
# The heading over the two choices of what the Enter key makes in a text: a break between paragraphs, or a break of the line within the paragraph.
editor-enter-key = Klávesa Enter
editor-enter-paragraph = Konec odstavce
editor-enter-line = Konec řádku
editor-image = Obrázek
# A name or a number that follows what it says: a menu of those there are.
editor-field = Pole

## The words beside a line, in the margin across from the numbers

editor-annotation = Marginálie
# In the right-click menu of the text.
editor-annotation-item = Marginálie…
# Its field, named by the margin that it stands in.
editor-annotation-right = Pravý okraj
editor-annotation-left = Levý okraj

## Where a line begins, and the step (stage 4 of the contributors and the lines)
# In the right-click menu of the text, with a check while the line the cursor is in does so.
editor-line-continues = Začíná, kde předchozí řádek skončil

# In the right-click menu of the text, in a point of a numbered list, with a check where the list is counted from 1 there.
editor-list-begin-again = Začít zde znovu

# Read aloud of what is seen in the margin where a numbering is started and stopped, with the formatting marks. { $name } is the name of the numbering.
editor-numbering-start = Začátek číslování „{ $name }“
editor-numbering-stop = Konec číslování „{ $name }“

## The ground of words, a highlight with a choice of colours (record 0116): a tool in the bar of a text, and under Marks. The name of it is editor-highlight, above. It goes into every document.

# In the menu of colours for a highlight: takes the highlight away.
editor-highlight-none = Žádná
# The colours of that menu, those of marker pens, by their plain names.
editor-highlight-yellow = Žlutá
editor-highlight-green = Zelená
editor-highlight-blue = Modrá
editor-highlight-pink = Růžová
editor-highlight-orange = Oranžová
editor-highlight-purple = Fialová
editor-highlight-grey = Šedá
# The last entry of that menu: opens the system's own window for choosing any colour.
editor-highlight-other = Další barvy…
# The button in the bar of a text that opens that menu of colours.
editor-highlight-colour = Barva zvýraznění

## The menu of spelling in the row of writing tools (record 0170), and the dialog of the document's language.
editor-language-document-title = Jazyk dokumentu

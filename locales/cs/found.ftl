# Citations that were found in a text written elsewhere, and the panel at
# the side in which they are gone through (ADR 0015), in English. See
# locales/README.md.

## The panel.

found-title = Nepřiřazené citace
# On the tab of the panel, beside the other tabs: short.
found-tab = Nepřiřazené citace
found-between = Změnit velikost panelu
found-taken-years = Závorky s rokem
found-taken-named = Poznámky, které jmenují některý z vašich záznamů
found-taken-notes = Každá poznámka
found-asking = Procházejí se vaše záznamy…
found-make-certain = { $count ->
    [one] Udělat citaci z té jisté
    [few] Udělat citace ze { $count } jistých
   *[other] Udělat citace z { $count } jistých
}
found-made = { $count ->
    [one] Byla vytvořena jedna citace
    [few] Byly vytvořeny { $count } citace
   *[other] Bylo vytvořeno { $count } citací
}
found-made-undo = Ctrl+Z je vezme zpět, jako jeden krok.
found-library-failed = Vaše záznamy nelze projít.
found-nothing = Není co procházet
found-nothing-looked = V zobrazeném textu nezbývá žádná nepřiřazená citace, ani text, který jako citace jen vypadá.
found-nothing-looked-more = V zobrazeném textu nezbývá žádná nepřiřazená citace, ani text, který jako citace jen vypadá. Výše lze za citace brát víc.
found-nothing-not-looked = V zobrazeném textu nezbývá žádná nepřiřazená citace vytvořená programem ani žádná značka. Text, který jen vypadá jako citace, se hledá, když výše řeknete, co se za ni má brát: závorky s rokem, nebo poznámky.
found-list-label = Nepřiřazené citace
found-untitled = Bez názvu
found-in-a-note = V poznámce
# The element of the document a citation stands in.
found-in = V „{ $element }“
found-in-note-of = V poznámce k „{ $element }“
# Set small and high after the words a note stands after.
found-note-mark = pozn.
found-position = { $index } z { $count }
found-previous = Předchozí
found-next = Další
found-list-show = Zobrazit seznam
found-list-hide = Skrýt seznam
found-later = Později
found-leave = Ponechat jako text
found-make = Udělat z toho citaci

## How sure the library is of what it proposes.

found-sure-certain = Jistá shoda
found-sure-likely = Pravděpodobná shoda
found-sure-possible = Možná shoda
found-sure-none = Žádná shoda

## By what a citation was found.

found-by-zotero = Vytvořeno Zoterem
found-by-mendeley = Mendeley
found-by-key = Citační klíč
found-by-form = Vypadá jako citace

## The citation that is to be made.

found-the-citation = Citace
found-no-works = Nejmenuje žádné dílo. Přidejte je, nebo to ponechte jako text, jímž to je.
found-add-work = Přidat dílo
found-author-in-text = Autor v textu: Nagy (1979)
found-pick-work = Citované dílo: autor, název, rok
found-pick-add = Přidat dílo do citace
found-too-little = Soubor říká o tomto díle příliš málo na to, aby z něj šel udělat záznam
found-reference-failed = Záznam nelze vytvořit

## A citation that stands in a note.

found-in-note = Stojí v poznámce
found-note-becomes = Poznámka se stane citací
# What the note says besides its works, which becomes the words before them, after them, or both.
found-note-around = Co poznámka říká navíc, jde před její díla a za ně{ $has ->
        [before] : „{ $before }“ před
        [after] : „{ $after }“ za
       *[both] : „{ $before }“ před, „{ $after }“ za
    }. Citační styl to vysází v řádku, nebo v poznámce.
found-note-style = Citační styl to vysází v řádku, nebo v poznámce.
found-citation-in-note = Citace stojí v poznámce
    .hint = Poznámka zůstane poznámkou s tím, co říká navíc.
found-for-all = Tak pro všechny následující
found-note-not = Nestojí v poznámce.
# What else the note holds, by the name of what it is in the text.
found-note-holds = Poznámka obsahuje { $what ->
        [math] vzorec
        [crossref] křížový odkaz
        [citation] citaci
        [hard_break] druhý řádek
       *[other] něco, co není text
    }, což slova před dílem a za ním nemohou obsahovat.
found-note-another = Poznámka obsahuje další nepřiřazenou citaci, která by se ve slovech za touto ztratila.

## Why what was asked could not be done.

found-trouble-gone = Už není v textu.
found-trouble-changed = Text se zde od návrhu změnil a byl prohlédnut znovu.
found-trouble-cannot = Zde z toho citaci udělat nelze.

## One work of a citation, as the text says it is.

# Those who made it: “Nagy and Lord”, “Nagy et al.”
found-people-two = { $first } a { $second }
found-people-more = { $first } et al.
found-work-a-work = Dílo
found-work-looking = { $work } se hledá mezi vašimi záznamy…
found-work-no-tag = { $work } je značka, kterou nemá žádný z vašich záznamů.
found-work-not-found = { $work } nebylo mezi vašimi záznamy nalezeno.
found-work-chosen = Zvoleno vámi
# The writer chose this reference for another citation of the same work, and this one followed.
found-work-followed = Jak jste zvolili pro totéž dílo
found-work-certain = Jisté
found-work-likely = Pravděpodobné
found-work-possible = Možné
# What the text says the work is.
found-work-for = pro „{ $work }“
found-work-others = Jiné shody
found-work-or = Nebo
found-work-may-be = Může to být
found-work-another = Jiný…
found-work-find = Najít…
found-work-add = Přidat k vašim záznamům

## Fewer words, stage 2 (agent "chrome")

# Over the switches of what is taken for citations in plain text.
found-plain-text = Citace v prostém textu

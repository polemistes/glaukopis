# What can be done on the pages: the actions in the panel beside them, in the menu of a right click and
# in the search. A name is what the thing does, in a word or three. What stands after ".also" is never
# shown: other words that it is found by in the search, with a comma between.
# See locales/README.md.

## The panel.

# A button at the end of the bar of the pages, which shows the panel beside them or closes it; and the field over the panel, in which both are found.
doing-panel = Akce a nastavení
# The line between the pages and the panel, told to those who cannot see it: dragged, it makes the panel wider or narrower.
doing-between = Mezi stránkami a panelem
# Before the place where what is said holds: "Applies to [Every Text paragraph]".
doing-applies-to = Platnost
# At the foot of the panel: a list of all that lies on the page, what is in front first.
doing-layers = Vrstvy
# The name of what is taken where words are marked.
doing-words = Slova
# In the menu of a right click, over a list of all that lies where the pointer is, of which one can be chosen.
doing-select = Vybrat
# What an action or a setting is of, where that is several things taken together, or an element of the document.
doing-several = Několik
# The name of what is taken where that is several boxes together, over what can be done with them. $count is how many, two or more.
doing-together = { $count ->
    [one] Vybrán { $count }
    [few] Vybrány { $count }
   *[other] Vybráno { $count }
}
doing-element = Prvek

## What is done with pages.

doing-add = Přidat stránku
    .also = nová, vložit, další, za
# Where a page is added: right after the one that is taken, or after the last of all the pages that a text goes on on, however long that becomes. $name is what the text is called.
doing-after-page = Za tuto stránku
doing-after-run = Za „{ $name }“
doing-add-before = Přidat stránku před
    .also = nová, vložit, další
# A new page after it with the same boxes, empty.
doing-duplicate = Duplikovat
    .also = kopírovat, stejné rámečky, nová stránka
doing-earlier = Přesunout dopředu
    .also = pořadí, před, první
doing-later = Přesunout dozadu
    .also = pořadí, za

## What is done with boxes, images and tables, and with pages.

doing-cut = Vyjmout
    .also = přesunout
doing-copy = Kopírovat
    .also = duplikovat, znovu, stejné
doing-paste = Vložit
    .also = přidat
doing-delete = Smazat
    .also = odebrat, odstranit, koš
doing-front = Přenést do popředí
    .also = přes, nad, vrstva, pořadí, skryté, dopředu
doing-back = Přenést do pozadí
    .also = za, pod, vrstva, pořadí, dozadu
# The text of the box goes on in another box.
# The points and the curves that a shape is made of, which are then changed on the page.
doing-points = Upravit body
    .also = tvar, křivka, roh, uzel, oříznutí
doing-go-on = Pokračovat v jiném rámečku
    .also = navázat, propojit, provázat, další, plný, místo
# A switch: gives the image, the table or the equation a caption, or takes it away.
doing-caption = Popisek
    .also = označení, číslo, pořadové číslo, text
# Gives a caption to every image, table and formula that has none.
doing-captions = Přidat popisky
    .also = obrázek, tabulka, označení, číslo, pořadové číslo

## What is done with words.

# Puts in something that the program fills in, as the number of the page.
doing-field = Pole
    .also = číslo stránky, název, vložit, pokračování
# Puts the next number of a numbering where the cursor is: one of the places in the text that a numbering numbers.
doing-insert-number = Vložit číslo
    .also = číslování, místo, počítat
# A switch: while it is on, each press in a text puts the next number there.
doing-place-numbers = Umísťovat čísla
    .also = číslo, číslování, vložit, počítat
# Where a number that was typed in the text is selected: finds all that are typed like it, and makes numbers of a numbering of them.
doing-like-this = Udělat čísla ze všech podobných…
    .also = číslo, číslování, převést, najít
# Words beside the line that the cursor is on, in the margin.
doing-annotation = Marginálie…
    .also = okraj, poznámka, slova, vedle
# Shows in the text, beside the pages, what stands here.
doing-go-to-text = Přejít k textu
    .also = zobrazit, otevřít, upravit, textové zobrazení
# Takes away the tie that a word has with a word in another text.
# Ties the word that the cursor is in to one of another text, so that the two stand beside each other.
doing-tie = Propojit
    .also = souběžně, společně, stejná výška, překlad, vazba
doing-untie = Rozpojit
    .also = uvolnit, propojení

## What is added by drawing it on a page, as the search has it.

doing-add-box = Přidat textový rámeček
    .also = nový, vložit, textové pole, rám, záhlaví, zápatí, živé záhlaví, číslo stránky, paginace
doing-add-picture = Přidat obrázek
    .also = nový, vložit, fotografie, ilustrace
doing-add-line = Přidat čáru
    .also = nová, vložit, linka, tah
doing-add-shape = Přidat tvar
    .also = nový, vložit, kruh, čtverec, obdélník
doing-add-freeform = Přidat volný tvar
    .also = nový, vložit, kreslit, pero, křivka, mnohoúhelník
doing-add-image-frame = Přidat obrázkový rámeček
    .also = nový, vložit, zástupný, obrázek, rám
doing-add-element-frame = Přidat rámeček s prvkem
    .also = nový, vložit, zástupný, text, rám

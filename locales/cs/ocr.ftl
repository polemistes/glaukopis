# Text read from PDFs and pictures by Tesseract: in the dialog of files
# brought in, in the files of a reference, in the store of pictures, and in
# the settings. See locales/README.md.

## Reading

ocr-filter = PDF a obrázky
ocr-no-tesseract = Tesseract, který čte text v obrázcích, není nainstalován nebo nebyl nalezen. Nainstalujte ho správcem balíčků svého systému, s daty jazyků, které čtete (na Archu: tesseract a tesseract-data-eng, tesseract-data-ces a tak dále), nebo řekněte v nastavení, kde je.
ocr-failed = Text nelze přečíst.
ocr-looking = Prohlíží se { $file }…
ocr-about-picture = Text se čte z obrázku.

ocr-read = Číst text
ocr-read-text-pages = Převzít stránky, které text mají
ocr-take-text = Převzít text
ocr-reading = Čte se { $file }…
ocr-reading-pages = { $done ->
    [one] Přečtena { $done } z { $total } stránek
    [few] Přečteny { $done } z { $total } stránek
   *[other] Přečteno { $done } z { $total } stránek
}
ocr-reading-hint = Stránka trvá několik sekund. Zrušit čtení zastaví.

## How the text is read: what to try when a reading goes badly

ocr-how-dpi = Rozlišení, v bodech na palec
ocr-how-layout = Rozvržení stránky
ocr-how-layout-auto = Jak usoudí Tesseract
ocr-how-layout-column = Jeden sloupec
ocr-how-layout-block = Jeden blok textu
ocr-how-layout-sparse = Řídký text
ocr-how-contrast = Černobíle
ocr-how-hint = Co zkusit, když čtení dopadne špatně: vyšší rozlišení pro drobný tisk, jeden sloupec, když se sloupce pletou, jeden blok textu pro jediný odstavec a černobíle pro slabý nebo nerovnoměrný tisk.

## The languages of the text

ocr-languages = Jazyky textu
ocr-languages-hint = Nejpravděpodobnější první. Každý další čtení zpomalí a ne vždy zlepší.
ocr-language-add = Přidat jazyk…
ocr-language-remove = Odebrat { $language }
# A script rather than a language: "Latin script".
ocr-language-script = { $script } (písmo)
ocr-language-fraktur = { $language }, fraktura
ocr-language-old = { $language }, starší
ocr-language-vertical = { $language }, psaný svisle

## A PDF of the library made searchable

ocr-searchable-button = Učinit prohledávatelným…
ocr-searchable-title = Učinit PDF prohledávatelným
ocr-searchable-damaged = PDF nelze rozebrat, aby se dalo změnit: může být poškozené. Jeho text lze přesto načíst do projektu jako mapu.
ocr-searchable-make = Učinit prohledávatelným
ocr-searchable-done = { $count ->
    [one] PDF je prohledávatelné: přečtena jedna stránka
    [few] PDF je prohledávatelné: přečteny { $count } stránky
   *[other] PDF je prohledávatelné: přečteno { $count } stránek
}
ocr-searchable-failed = { $count ->
    [one] Jednu stránku nelze přečíst.
    [few] { $count } stránky nelze přečíst.
   *[other] { $count } stránek nelze přečíst.
}

## A PDF of the library read into a document, as a tree of elements

ocr-map-title = Mapa textu
ocr-map-into = Do projektu
ocr-map-new-project = Nový projekt, pojmenovaný po něm
ocr-map-making = Vytváří se mapa…
ocr-map-failed = Mapu nelze vytvořit.

## The text of a picture of the store

ocr-picture-title = Text v obrázku
ocr-picture-empty = V obrázku nebyl nalezen žádný text.
ocr-picture-copy = Kopírovat
ocr-picture-copied = Text je zkopírován
ocr-picture-map = Vytvořit z něj mapu

## Tesseract in the settings

ocr-settings-looking = Hledá se…
ocr-settings-missing = Nenalezen. Je potřeba ke čtení textu ze skenů a obrázků. Nainstalujte tesseract správcem balíčků svého systému, s daty jazyků, které čtete (na Archu tesseract-data-eng pro angličtinu, tesseract-data-ces pro češtinu, tesseract-data-grc pro starou řečtinu, …), nebo níže řekněte, kde je.
ocr-settings-by-itself = Nalezen sám
ocr-settings-where = Kde je Tesseract
ocr-settings-look-failed = Tesseract nelze hledat
ocr-settings-has-none = Nemá data žádného jazyka: nainstalujte data některého, například tesseract-data-eng.
ocr-settings-first = Zprvu číst v
ocr-settings-how = Jak se text zprvu čte

## What becomes of the text a PDF has (the same in every dialog that reads one).

## What is found of the text a PDF has, and what can be done with it (ADR 0044).

## The shape of the pages, and scripts whose letters look alike (ADR 0045).

## The strip of the pages of a PDF, drawn small, to choose a page from.

# The panes of the workbench: the picture of the page in view, the text the
# PDF has for it, what Tesseract read of it with the page's trials, and the
# column of the reading settings beside them. The panes' titles and their
# lines on a page without text are ocr-text-page, ocr-text-title and
# ocr-text-page-none above; the blocks drawn on the picture, ocr-tried-blocks.

# The pages of the workbench

## The settings in plain words, stage 1: the Fraktur models named by the languages they were trained on.

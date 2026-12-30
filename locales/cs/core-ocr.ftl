# What the core says of text read from PDFs and pictures, in English.
# See locales/README.md.

## What a file is.

ocr-kind-pdf = PDF
ocr-numbers-of-lines = Řádky
ocr-numbers-of-pages = Stránky
ocr-no-headings = Nebyl nalezen žádný nadpis: prvky jsou stránky.
ocr-kind-picture = Obrázek

## When text cannot be read.

ocr-stopped = Čtení bylo zastaveno.
ocr-no-language = Tesseract nemá data pro jazyk „{ $language }“.
ocr-no-languages = Tesseract nemá data pro žádný jazyk. Importujte některý v Nastavení › Programy, nebo ho nainstalujte správcem balíčků svého systému, například tesseract-data-eng na Archu.
ocr-not-pdf = „{ $file }“ není PDF.
ocr-no-pages = „{ $file }“ nemá žádné stránky.
ocr-locked = „{ $file }“ je zamčen heslem a jeho stránky nelze vykreslit.
ocr-unreadable = „{ $file }“ nelze přečíst jako PDF. Může být poškozen.
ocr-page-not-drawn = Stránku { $page } nelze vykreslit.
ocr-no-such-page = PDF nemá stránku { $page }: má jich { $pages }.
ocr-reading-gone = Čtení už není uchováno: přečtěte soubor znovu.
ocr-picture-unreadable = Obrázek nelze přečíst: { $message }
ocr-not-made = Tesseract nevytvořil { $path }.
ocr-not-made-said = Tesseract nevytvořil { $path }. Řekl: { $message }
ocr-drawing = Kresba (SVG) v sobě nemá žádný obrázek, z něhož by se dal číst text.
ocr-child-time = Čtení „{ $file }“ trvalo déle, než smí, a bylo zastaveno. Soubor může být poškozený nebo vytvořený způsobem, který nelze číst.
ocr-child-memory = Čtení „{ $file }“ potřebovalo víc paměti, než smí, a bylo zastaveno. Soubor může být poškozený nebo vytvořený způsobem, který nelze číst.
ocr-child-failed = „{ $file }“ nelze přečíst: { $message }
ocr-child-not-started = „{ $file }“ nelze přečíst, protože nelze spustit proces, v němž by se četl: { $message }

## Making a PDF searchable.

ocr-searchable-locked = PDF je zamčeno a nelze je učinit prohledávatelným. Jeho text lze přesto načíst do dokumentu jako prvky.
ocr-searchable-unreadable = PDF nelze učinit prohledávatelným: { $message }
ocr-not-whole = co bylo vytvořeno, se nepřečetlo zpět celé, a nebylo uchováno.

## What the one who reads a PDF should know, before the elements are made.

ocr-remark-failed = Stránku { $page } nelze přečíst: { $message }
ocr-remark-more-failed = { $count ->
    [one] Ještě jednu stránku nelze přečíst.
    [few] Ještě { $count } stránky nelze přečíst.
   *[other] Ještě { $count } stránek nelze přečíst.
}
ocr-remark-empty = Nebyl nalezen žádný text.
ocr-remark-poorly = { $count ->
    [one] Jedna stránka se přečetla špatně: { $pages }. S jiným jazykem, s modelem Fraktur pro lomené písmo nebo s jiným rozvržením by se mohla přečíst lépe; vyzkoušejte to, než ji přečtete znovu.
    [few] { $count } stránky se přečetly špatně: { $pages }. S jiným jazykem, s modelem Fraktur pro lomené písmo nebo s jiným rozvržením by se mohly přečíst lépe; vyzkoušejte jednu stránku, než je přečtete všechny znovu.
   *[other] { $count } stránek se přečetlo špatně: { $pages }. S jiným jazykem, s modelem Fraktur pro lomené písmo nebo s jiným rozvržením by se mohly přečíst lépe; vyzkoušejte jednu stránku, než je přečtete všechny znovu.
}

## What a reading of a PDF came to (ADR 0044).

ocr-remark-counts = { $read ->
    [0] Tesseract nepřečetl žádnou stránku
    [one] Tesseract přečetl jednu stránku
    [few] Tesseract přečetl { $read } stránky
   *[other] Tesseract přečetl { $read } stránek
}, { $taken ->
    [0] z vlastního textu PDF nebyla převzata žádná
    [one] z vlastního textu PDF byla převzata jedna
    [few] z vlastního textu PDF byly převzaty { $taken }
   *[other] z vlastního textu PDF bylo převzato { $taken }
} a { $failed ->
    [0] žádnou nebylo možné přečíst.
    [one] jednu nebylo možné přečíst.
    [few] { $failed } nebylo možné přečíst.
   *[other] { $failed } nebylo možné přečíst.
}
# Stands in the element in the place of a page that could not be read.
ocr-page-failed-line = [Tuto stránku se nepodařilo přečíst: { $message }]
ocr-why-no-tesseract = Tesseract, který čte text v obrázcích, není nainstalován.

## The settings in plain words, stage 1: the Fraktur models named by the languages they were trained on.

# Under pages read poorly, where the language read was once set in Gothic type, and neither Norwegian nor Danish was read.
ocr-remark-fraktur = Knihy v lomeném písmu, jakých bylo mezi norskými, dánskými, švédskými a německými přibližně do roku 1900 mnoho, se čtou modelem „Fraktur (lomené písmo), němčina“, zvoleným jako první nebo samostatně, ať jsou v jakémkoli jazyce. Nezná æ, ø ani å a čte je jako e, o a a.
# The same, where Norwegian or Danish was read: the Fraktur model of Glaukopis's server that knows æ, ø and å.
ocr-remark-fraktur-dan = Norské a dánské knihy v lomeném písmu, jakých bylo přibližně do roku 1900 mnoho, se čtou modelem „Fraktur (lomené písmo), norština a dánština“, importovaným ze serveru Glaukopis a zvoleným jako první nebo samostatně, ať jsou vedle něj jakékoli jazyky: zná æ, ø a å, která německý nezná.

# Making a PDF of a stack: none of its images or texts could be made a page.
ocr-book-no-pages = Z žádného obrázku ani textu nelze vytvořit stránku.

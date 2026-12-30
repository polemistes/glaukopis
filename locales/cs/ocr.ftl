# Text read from PDFs and pictures by Tesseract: in the dialog of files
# brought in, in the files of a reference, in the store of pictures, and in
# the settings. See locales/README.md.

## Reading

ocr-filter = PDF a obrázky
ocr-no-tesseract = Tesseract, který čte text v obrázcích, není nainstalován nebo nebyl nalezen. Nainstalujte ho správcem balíčků svého systému, s daty jazyků, které čtete (na Archu: tesseract a tesseract-data-eng, tesseract-data-ces a tak dále), nebo uveďte v nastavení, kde je.
ocr-failed = Text nelze přečíst.
ocr-looking = Prohlíží se { $file }…
ocr-about-picture = Text se čte z obrázku.
# Where the pages of a PDF are pictures of too few dots to the inch to be read well.
ocr-low-resolution = Stránky jsou obrázky o rozlišení { $dpi } bodů na palec: příliš málo na to, aby se jejich písmena dala dobře přečíst, ať se zvolí cokoli.
ocr-low-resolution-text = Novým čtením se text, který PDF má, nezlepší.

ocr-trying = Čte se stránka { $page }…
ocr-tried-nothing = Na stránce { $label } nebyl přečten žádný text.
ocr-tried-blocks = { $count ->
    [one] Zobrazit blok textu
    [few] Zobrazit { $count } bloky textu
   *[other] Zobrazit { $count } bloků textu
}
ocr-tried-blocks-hint = Bloky textu, které Tesseract našel, očíslované v pořadí, v jakém je čte. Dva sloupce vzaté jako jeden nebo poznámky vzaté do textu se čtou v nesprávném pořadí: jiné rozvržení je může oddělit.

ocr-read = Číst text
ocr-read-pages = { $count ->
    [one] Číst jednu stránku
    [few] Číst { $count } stránky
   *[other] Číst { $count } stránek
}
ocr-read-text-pages = Převzít stránky, které text mají
ocr-take-text = Převzít text
ocr-reading = Čte se { $file }…
ocr-reading-pages = { $done ->
    [one] Přečtena { $done } z { $total } stránek
    [few] Přečteny { $done } z { $total } stránek
   *[other] Přečteno { $done } z { $total } stránek
}
ocr-reading-hint = Stránka trvá několik sekund.

## How the text is read: what to try when a reading goes badly

ocr-how-dpi = Rozlišení (dpi)
ocr-how-layout = Rozvržení stránky
ocr-how-layout-auto = Automaticky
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
ocr-language-fraktur = { $language }, Fraktur
ocr-language-old = { $language }, starší
ocr-language-vertical = { $language }, svisle

## A PDF of the library made searchable

ocr-searchable-button = Učinit prohledávatelným…
ocr-searchable-title = Učinit PDF prohledávatelným
ocr-searchable-damaged = PDF nelze rozebrat, aby se dalo změnit: může být poškozené. Jeho text lze přesto načíst do dokumentu jako prvky.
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
ocr-searchable-poorly = { $count ->
    [one] Jedna stránka se přečetla špatně: { $pages }.
    [few] { $count } stránky se přečetly špatně: { $pages }.
   *[other] { $count } stránek se přečetlo špatně: { $pages }.
} Zkuste stránku s jiným jazykem, nebo s modelem Fraktur pro lomené písmo.

## A PDF of the library read into a document, as a tree of elements

ocr-map-title = Importovat jeho text
ocr-map-into = Do dokumentu
ocr-map-new-project = Nový dokument, pojmenovaný podle něj
ocr-map-make = Importovat
ocr-map-making = Importuje se…
ocr-map-failed = Prvky nelze vytvořit.

## The text of a picture of the store

ocr-picture-title = Text v obrázku
ocr-picture-empty = V obrázku nebyl nalezen žádný text.
ocr-picture-copy = Kopírovat
ocr-picture-copied = Text je zkopírován
ocr-picture-copy-failed = Text nelze zkopírovat
ocr-picture-map = Vytvořit z něj prvek

## Tesseract in the settings

ocr-settings-looking = Hledá se…
ocr-settings-missing = Nenalezen. Je potřeba ke čtení textu ze skenů a obrázků. Nainstalujte tesseract správcem balíčků svého systému, s daty jazyků, které čtete (na Archu tesseract-data-eng pro angličtinu, tesseract-data-ces pro češtinu, tesseract-data-grc pro starou řečtinu, …), nebo níže uveďte, kde je.
# The Tesseract found is made for a newer macOS than this Mac has, and is not used. $least is a version of macOS: 14.8.
ocr-settings-needs-newer-system = Nalezený Tesseract potřebuje macOS { $least } nebo novější. Je potřeba jen ke čtení textu ve skenech a obrázcích.
ocr-settings-by-itself = Nalezen automaticky
ocr-settings-where = Umístění Tesseractu
ocr-settings-look-failed = Tesseract nelze hledat
ocr-settings-title = Optické rozpoznávání znaků (OCR)
ocr-settings-has-none = Nemá data žádného jazyka: importujte je níže, nebo je nainstalujte správcem balíčků svého systému, například tesseract-data-eng.
ocr-settings-first = Výchozí jazyky OCR
ocr-settings-how = Výchozí nastavení OCR
ocr-settings-languages = Jazyky OCR
ocr-settings-languages-hint = Glaukopis používá k OCR Tesseract. Jazykové soubory, které zde importujete, se použijí místo těch, které máte případně nainstalované v systému.
ocr-source-system = Systém
ocr-source-imported = Importováno
ocr-settings-not-found = Tesseract nebyl nalezen. Uveďte, kde je, níže v části Programy.

## What becomes of the text a PDF has (the same in every dialog that reads one).

ocr-text-title = Text PDF

## What is found of the text a PDF has, and what can be done with it (ADR 0044).

ocr-text-scheme-greek-names = Řečtina je uložena jako názvy glyfů ({ $fonts }) a lze ji převést na řecká písmena.
ocr-text-scheme-expert-names = Kapitálky a skákavé číslice ({ $fonts }) jsou uloženy pod názvy a lze je převést na písmena a číslice.
ocr-text-scheme-beta-code = Řečtina je zapsána v Beta Code a lze ji převést na řecká písmena.
ocr-text-page = Stránka { $label }
ocr-text-page-none = Na této stránce není text: čte se z jejího obrázku.
ocr-text-rest-failed = Stránky za těmito nelze přečíst.
ocr-searchable-make-readable = Učinit čitelným
ocr-searchable-readable-done = { $count ->
    [one] Text PDF je teď čitelný: jedno písmo dostalo svá písmena
    [few] Text PDF je teď čitelný: { $count } písma dostala svá písmena
   *[other] Text PDF je teď čitelný: { $count } písem dostalo svá písmena
}

## The shape of the pages, and scripts whose letters look alike (ADR 0045).

ocr-shape = Zachovat podobu stránek
ocr-shape-hint = Nadpisy, řádky ponechané jako řádky, čísla na okraji a živá záhlaví vynechaná. Je-li vypnuto, stanou se ze stránek prosté odstavce.
# How a PDF read with its shape kept becomes elements: the PDF's own tree, or an element for each page.
ocr-structure = Prvky
ocr-structure-headings = Podle nadpisů
ocr-page-marks = Označit, kde začíná každá stránka
ocr-page-marks-hint = Číslo stránky v místě, kde začala.
# What is made of a PDF that was read, asked after the reading: the same reading made anew.
ocr-made-title = Struktura
ocr-made-headings = { $count ->
    [0] Nenalezeny žádné nadpisy
    [one] Podle jediného nadpisu
    [few] Podle { $count } nadpisů
   *[other] Podle { $count } nadpisů
}
ocr-made-pages = { $count ->
    [one] Podle jediné stránky
    [few] Podle { $count } stránek
   *[other] Podle { $count } stránek
}
ocr-made-failed = Prvky nelze vytvořit znovu
# The outline shown before a PDF read by its headings is made into elements.
ocr-outline-title = Náhled
ocr-outline-all = Zobrazit všechny ({ $count })

# The styles of text that recur beside the body, shown after the reading, for the writer to say what each is.
ocr-styles-title = Nalezené styly
ocr-styles-about = { $count ->
    [one] Vedle hlavního textu se opakuje jeden styl textu. Určete, co to je, nebo ho ponechte jako text.
    [few] Vedle hlavního textu se opakují { $count } styly textu. U každého určete, co to je, nebo je ponechte jako text.
   *[other] Vedle hlavního textu se opakuje { $count } stylů textu. U každého určete, co to je, nebo je ponechte jako text.
}
# How often a style found occurs: "12 times on 9 pages".
ocr-styles-often = { $count ->
    [one] Jednou
    [few] { $count }krát
   *[other] { $count }krát
} na { $pages ->
    [one] jedné stránce
    [few] { $pages } stránkách
   *[other] { $pages } stránkách
}
ocr-styles-own = Vlastní druh…
ocr-styles-own-name = Název druhu
# The first guess of the name of a kind of your own: the look of the style in words, put together as "{ $look } text", "Smaller italic text", "Indented text", or for lines kept as lines, "{ $look } lines kept", "Lines kept". $kept is yes for lines kept, where a language bends the words of the look by it.
ocr-style-guess = { $kept ->
    [yes] { $look } ponechané řádky
   *[other] { $look } text
}
ocr-style-indented = { $kept ->
    [yes] odsazené
   *[other] odsazený
}
ocr-style-smaller = { $kept ->
   *[other] menší
}
ocr-style-larger = { $kept ->
   *[other] větší
}
ocr-style-bold = { $kept ->
    [yes] tučné
   *[other] tučný
}
ocr-style-italic = { $kept ->
    [yes] kurzivní
   *[other] kurzivní
}
# A style that differs from the body only by its font.
ocr-style-family = Text písmem { $family }
ocr-style-other = Jiný text
# A script among the languages chosen, as it stands in the warning below: "the Greek script is read together with the Latin".
ocr-script = { $script ->
    [Greek] řecké písmo
    [Cyrillic] cyrilice
   *[Latin] latinka
}
# $alike: the letters that look alike, in pairs, the first script's first: "ϲ c, ο o, ν v".
ocr-languages-scripts-alike = Společně se čtou dvě písma, { $a } a { $b }: písmena, která v nich vypadají stejně ({ $alike }), se často čtou jako ta druhá a celá slova vycházejí špatně. Pro jediné písmo ostatní odeberte.

## The strip of the pages of a PDF, drawn small, to choose a page from.

ocr-strip = Stránky
ocr-strip-page = Stránka { $number }
# A page that could not be drawn, where nothing more is said of why.
ocr-strip-page-failed = Nevykresleno
# $from and $to: the first and the last of the pages, counted from one, that were to be drawn together.
ocr-strip-failed = Stránky { $from }–{ $to } nelze vykreslit.

# The panes of the workbench: the picture of the page in view, the text the
# PDF has for it, what Tesseract read of it with the page's trials, and the
# column of the reading settings beside them. The panes' titles and their
# lines on a page without text are ocr-text-page, ocr-text-title and
# ocr-text-page-none above; the blocks drawn on the picture, ocr-tried-blocks.

ocr-settings-heading = Nastavení OCR
# The button under the reading settings: the page in view is read with them.
ocr-settings-try = Zkusit stránku { $page }
# A trial's settings said in a line, where no language was chosen: Tesseract then reads English.
ocr-settings-said-no-language = angličtina (výchozí)
# A trial's settings said in a line, where the page was made black and white before it was read.
ocr-settings-said-contrast = Č/B
# How large the picture of the page is shown: the whole page in the pane, or its own size, or twice that.
ocr-picture-size = Velikost obrázku
ocr-picture-fit = Přizpůsobit
ocr-picture-actual = 100 %
ocr-picture-double = 200 %
# The alternative text of the picture of the page in view.
ocr-picture-alt = Stránka { $label }
ocr-pane-translated = Dekódovat názvy glyfů
ocr-pane-sound = Čte se jako text
ocr-pane-poor = Nečitelný text
ocr-pane-tesseract = Text z OCR
ocr-pane-try-hint = Stiskněte „Zkusit stránku { $page }“ a tato stránka se přečte s nastavením vedle.
# How sure Tesseract was of a page tried, in one line: "Page 40: Low confidence (73%) · 89 of 251 words unsure". Low is under 80, good up to 89, high from 90.
ocr-tried-page = Stránka { $label }:
ocr-confidence-low = Nízká jistota ({ $confidence } %)
ocr-confidence-good = Dobrá jistota ({ $confidence } %)
ocr-confidence-high = Vysoká jistota ({ $confidence } %)
ocr-tried-unsure = { $unsure ->
    [0] žádné nejisté slovo
   *[other] nejistých slov: { $unsure } z { $words }
}
ocr-tried-low-hint = Pod 80 %: zkuste jiný jazyk, model Fraktur pro lomené písmo, nebo jiné rozvržení.
# The tooltip of a word Tesseract was unsure of.
ocr-pane-unsure-word = Přečteno s jistotou { $confidence } %
# Said after the line over the settings, where the pages selected are read in different ways: a change holds for all of them.
ocr-settings-scope-differ = (čtou se různě)
# Over the list of the page's trials, each said by the settings it was read with.
ocr-trials = Vyzkoušeno s
ocr-trial-confidence = { $confidence } %
ocr-trial-nothing = Nic nepřečteno
ocr-trial-use = Použít toto nastavení

# The pages of the workbench

# The line over the strip of pages says what each page gets: the text the PDF has, or what Tesseract reads.
ocr-pages-said-pdf = { $pages ->
    [one] Stránka převezme text, který PDF má.
    [few] Všechny { $pages } stránky převezmou text, který PDF má.
   *[other] Všech { $pages } stránek převezme text, který PDF má.
}
ocr-pages-said-read = { $pages ->
    [one] Stránku přečte Tesseract.
    [few] Všechny { $pages } stránky přečte Tesseract.
   *[other] Všech { $pages } stránek přečte Tesseract.
}
ocr-pages-said-both = { $pdf ->
    [one] Jedna stránka převezme text, který PDF má;
    [few] { $pdf } stránky převezmou text, který PDF má;
   *[other] { $pdf } stránek převezme text, který PDF má;
} { $read ->
    [one] jednu přečte Tesseract.
    [few] { $read } přečte Tesseract.
   *[other] { $read } přečte Tesseract.
}
# Where Tesseract is not installed, and pages are to be read.
ocr-pages-said-unreadable = { $pages ->
    [one] Stránku nelze přečíst: Tesseract není nainstalován.
    [few] Žádnou z { $pages } stránek nelze přečíst: Tesseract není nainstalován.
   *[other] Žádnou z { $pages } stránek nelze přečíst: Tesseract není nainstalován.
}
ocr-pages-said-both-unreadable = { $pdf ->
    [one] Jedna stránka převezme text, který PDF má;
    [few] { $pdf } stránky převezmou text, který PDF má;
   *[other] { $pdf } stránek převezme text, který PDF má;
} { $read ->
    [one] jednu nelze bez Tesseractu přečíst.
    [few] { $read } nelze bez Tesseractu přečíst.
   *[other] { $read } nelze bez Tesseractu přečíst.
}
ocr-pages-said-picture = Text se čte z obrázku.
ocr-pages-said-picture-unreadable = Text obrázku nelze bez Tesseractu přečíst.
# What the actions beside it hold for: every page, or those selected ($pages: "pages 39–120", as ocr-pages-selection says them).
ocr-pages-scope-all = { $pages ->
    [one] Pro stránku
    [few] Pro všechny { $pages } stránky
   *[other] Pro všech { $pages } stránek
}
ocr-pages-scope = Pro { $pages }
# Pages selected, as they stand in a sentence: "page 280", "pages 3–5, 9".
ocr-pages-selection = { $count ->
    [one] stránku { $pages }
    [few] stránky { $pages }
   *[other] stránky { $pages }
}
ocr-pages-all = Všechny stránky
ocr-pages-pdf = Text PDF
ocr-pages-pdf-hint = Tyto stránky převezmou text, který PDF má. Stránky bez textu se přesto čtou.
ocr-pages-read = Číst Tesseractem
ocr-pages-read-hint = Tyto stránky se znovu čtou z obrázků, ať mají jakýkoli text.
ocr-pages-decide = Rozhodnout podle kvality textu
ocr-pages-decide-hint = Stránku po stránce: text, který se čte jako text, se převezme; text, který ne, a stránky bez textu se čtou.

# The mark in the corner of a page in the strip, saying what it gets.
ocr-strip-source-pdf = PDF
ocr-strip-source-read = Číst
ocr-strip-source-pdf-hint = Převezme text, který PDF má.
ocr-strip-source-read-hint = Čte se Tesseractem.
ocr-strip-poor = Nečitelný text
# The band over a stretch of pages read alike: its languages, the resolution where it is not 300, the layout where it is told, and black and white.
ocr-strip-band-none = angličtina (výchozí)
ocr-strip-band-dpi = { $dpi } dpi
# Black and white, in short.
ocr-strip-band-contrast = Č/B
ocr-strip-band-hint = { $count ->
    [one] Stránka { $from }: { $said }
    [few] Stránky { $from }–{ $to }: { $said }
   *[other] Stránky { $from }–{ $to }: { $said }
}

# The summary of a reading, as the dialog opens: what the file is, said in parts joined by commas.
ocr-summary-pages = { $pages ->
    [one] Jedna stránka
    [few] { $pages } stránky
   *[other] { $pages } stránek
}
ocr-summary-scanned = naskenováno v { $dpi } dpi
ocr-summary-no-text = { $pages ->
    [one] bez vlastního textu
    [few] bez vlastního textu
   *[other] bez vlastního textu
}
ocr-summary-text-all = { $pages ->
    [one] s vlastním textem
    [few] všechny s vlastním textem
   *[other] všechny s vlastním textem
}
ocr-summary-text-some = { $with ->
    [one] jedna z nich s vlastním textem
    [few] { $with } z nich s vlastním textem
   *[other] { $with } z nich s vlastním textem
}
ocr-summary-poor = { $poor ->
    [one] z toho jedna se nečte jako text
    [few] z toho { $poor } se nečtou jako text
   *[other] z toho { $poor } se nečte jako text
}
ocr-summary-poor-all = který se nečte jako text
# Over the choice of what every page takes.
ocr-summary-whole = Zdroj textu
ocr-summary-mixed = Zvoleno stránku po stránce. Volba zde bude opět platit pro každou stránku.
# Under the reading settings, where no page is to be read with Tesseract.
ocr-summary-idle = Žádná stránka se nečte Tesseractem.
ocr-summary-pages-open = Prohlédnout a vyzkoušet stránky…
ocr-summary-picture-open = Vyzkoušet…
ocr-summary-back = Zpět na souhrn

## The settings in plain words, stage 1: the Fraktur models named by the languages they were trained on.

# Tesseract's Fraktur model, among the languages of the text: named for the type it reads, then for the language it was trained on.
ocr-language-fraktur-german = Fraktur (lomené písmo), němčina
# Glaukopis's own Fraktur model: Tesseract's, taught æ, ø and å on Norwegian books; it reads Danish as well.
ocr-language-fraktur-norwegian = Fraktur (lomené písmo), norština a dánština
# Under the languages of the text, where a model of Gothic type is installed and neither Norwegian nor Danish is chosen.
ocr-languages-fraktur-hint = Knihy v lomeném písmu, jak se často tiskly norské, dánské, švédské a německé přibližně do roku 1900, se čtou modelem „Fraktur (lomené písmo), němčina“, zvoleným jako první nebo samostatně, ať jsou v jakémkoli jazyce. Nezná æ, ø ani å; norské a dánské knihy se čtou modelem „Fraktur (lomené písmo), norština a dánština“, který je zná.
# The same, where Norwegian or Danish is chosen.
ocr-languages-fraktur-hint-dan = Norské a dánské knihy v lomeném písmu, jakých bylo přibližně do roku 1900 mnoho, se čtou modelem „Fraktur (lomené písmo), norština a dánština“, zvoleným jako první nebo samostatně, ať jsou vedle něj jakékoli jazyky: zná æ, ø a å, která německý nezná.

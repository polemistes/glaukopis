# The credits of Glaukopis: what it is built on and comes with, with their
# licences, in the window that a button in the About section of the
# settings opens. The names of the projects and their licences are not
# translated: they are in src/lib/settings/credits.ts.

credits-button = Poděkování a licence…
credits-title = Poděkování a licence
credits-own-licence = Glaukopis je svobodný software pod licencí GNU General Public License, verze 3 nebo pozdější (GPL-3.0-or-later). Stojí na práci projektů uvedených níže, podle licencí, pod nimiž ji poskytují.
# Before the authors of a project, where its licence asks for them to be named.
credits-by = Autorství: { $who }
# What a name stands for, when it is a link: "Opens { $url }".
credits-open = Otevře { $url }

## The groups

credits-group-built-on = Na čem stojí
credits-group-copied = Převzatý kód
credits-group-fonts = Písma
credits-group-data = Styly, slovníky a další data
credits-group-programs = Programy, s nimiž spolupracuje, jsou-li nainstalovány
credits-group-icons = Ikony
credits-group-owl = Sova
credits-group-lookup = Kde se dohledávají záznamy
credits-lookup-about = DOI v doi.org, Crossrefu a DataCite; knihy v katalozích K10plus, norských akademických knihoven, Deutsche Nationalbibliothek a Library of Congress; preprinty v arXivu; lékařská literatura v PubMedu. Posílá se jim jen to, co napíšete do dohledání.

## What each is to Glaukopis

credits-what-tauri = Rámec aplikace: její okno a cesta mezi rozhraním a vším ostatním.
credits-what-tauri-plugins = Okna pro výběr souborů a složek, otevírání souborů a adres v jiných programech a nové okno, když se Glaukopis spustí znovu.
credits-what-webkitgtk = Webové jádro, v němž se na Linuxu zobrazuje rozhraní. Je součástí systému, ne Glaukopis.
credits-what-gtk = Co se na Linuxu děje s oknem a se stránkou, pro protokol.
credits-what-zbus = Systémové okno pro výběr programu, v němž se má soubor otevřít, a čtení obrazovky přes portál pracovní plochy, na Linuxu.
credits-what-x11-dl = Čtení obrazovky pro výřez její části, na Linuxu s X11.
credits-what-core-graphics = Umístění displejů pro výřez části obrazovky, na macOS.
credits-what-core-foundation = Čtení oken na obrazovce pro výřez její části, na macOS.
credits-what-svelte = Je v něm napsáno rozhraní.
credits-what-prosemirror = Editor textů.
credits-what-yjs = Uchovává dokumenty, takže změny lze vracet a sdílet s ostatními hned, jak vznikají.
credits-what-y-prosemirror = Spojuje editor textů s tím, co uchovává dokument.
credits-what-y-protocols = Cesta, kterou změny sdíleného dokumentu putují na server a zpět.
credits-what-lib0 = Drobné nástroje, z nichž je postaven Yjs a jimiž rozhraní zapisuje, co posílá na server.
credits-what-yrs = Uchovává sdílené dokumenty na serveru dodávaném s Glaukopis.
credits-what-fractional-indexing = Udržuje pořadí prvků a součástí, když je přesouvá více lidí najednou.
credits-what-fluent-js = Slova rozhraní ve všech jazycích.
credits-what-fluent-rs = Slova jádra ve všech jazycích a kontrola vlastních překladů.
credits-what-pluralrules = Který tvar slova patří k číslu, v každém jazyce.
credits-what-unic-langid = Čte názvy jazyků.
credits-what-sys-locale = Zjišťuje jazyk systému.
credits-what-typst = Dodává písmena v jejich písmech a sází vzorce.
credits-what-krilla = Zapisuje soubory PDF.
credits-what-comemo = Pamatuje si, co Typst už spočítal, aby se stránky znovu vysázely rychle.
credits-what-moxcms = Převádí barvy dokumentu na barvy tiskového stroje.
# The licence asks for the words about the Independent JPEG Group as they stand.
credits-what-jpeg-encoder = Zapisuje fotografie v barvách tiskového stroje. This software is based in part on the work of the Independent JPEG Group.
credits-what-hayro = Vykresluje stránky souborů PDF, aby se dal číst jejich text a aby se daly zobrazit, a čte obrázky v PDF, které se zmenšuje.
credits-what-fax = Zapisuje černobílé obrázky jako fax, aby byly soubory PDF menší.
credits-what-lopdf = Čte a zapisuje soubory PDF: pro text, který PDF má, i pro text položený přes sken.
credits-what-flate2 = Rozbaluje, co je v souborech PDF zabaleno, jen do určité meze, aby malý soubor nezaplnil paměť.
credits-what-pdf-text-part = Čte písma a mapy znaků souborů PDF pro kód pdf-extract převzatý do Glaukopis.
credits-what-image = Čte a zapisuje obrázky.
credits-what-rusqlite = Čte databázi Zotera, aby se daly importovat jeho záznamy.
credits-what-sqlite = Databáze, v níž Zotero uchovává své záznamy, čtená pomocí rusqlite. Na Windows a macOS je zakompilována; na Linuxu se používá systémová.
credits-what-roxmltree = Čte XML: citační styly, soubory Wordu a to, co posílají katalogy.
credits-what-zip = Čte a zapisuje soubory Wordu a OpenDocument, dokumenty jako soubory a jazykové balíčky.
credits-what-calamine = Čte tabulkové sešity, pro načítané tabulky.
credits-what-kamadak-exif = Čte, kdy a kde byla fotografie pořízena.
credits-what-img-parts = Odebírá z obrázku, co o sobě jeho soubor říká, pro anonymizované dokumenty.
credits-what-onenote-parser = Čte vlastní soubory OneNotu, pro poznámky z něj načtené.
credits-what-typed-path = Předává čtečce souborů OneNotu cestu k souboru.
credits-what-encoding-rs = Čte text v kódováních, která mají starší soubory.
credits-what-spellbook = Kontroluje pravopis se slovníky Hunspellu.
credits-what-icu = Ví, co je který znak, aby se dala najít slova, a kde smí končit řádek.
credits-what-unicode-segmentation = Rozlišuje slova textu, aby se dala dělit.
credits-what-hypher = Ví, kde se smějí dělit slova, v mnoha jazycích.
credits-what-ttf-parser = Čte, co o sobě písmo říká.
credits-what-resvg = Kreslí obrázky SVG, aby se našly jejich obrysy.
credits-what-unicode-normalization = Převádí písmena s diakritikou na jednu podobu, aby se dala najít a porovnat.
credits-what-strsim = Jak jsou si podobná dvě jména nebo dva názvy, pro hledání duplicit.
credits-what-ureq = Komunikuje se službami, v nichž se dohledávají záznamy, a se serverem jazykových balíčků.
credits-what-sha2 = Rozlišuje soubory podle toho, co obsahují, a nachází soubory poznámek načtených z Evernotu.
credits-what-base64 = Přenáší obrázky a soubory jako text.
credits-what-serde = Čte a zapisuje data Glaukopis jako JSON.
credits-what-uuid = Dává všemu, co se uchovává, vlastní jméno.
credits-what-time = Data a časy.
credits-what-tempfile = Zapisuje soubory bezpečně, přes soubor vedle nich.
credits-what-tracing = Protokol toho, co aplikace dělá.
credits-what-thiserror = Chyby serveru dodávaného s Glaukopis.
credits-what-tokio = Pohání server dodávaný s Glaukopis, pro sdílení dokumentů.
credits-what-axum = Odpovídá těm, kdo se připojí k serveru dodávanému s Glaukopis.
credits-what-futures = Zpracovává, co server přijímá a odesílá, průběžně, jak to přichází.
credits-what-clap = Čte, s čím se spouští server dodávaný s Glaukopis.
credits-what-getrandom = Vytváří tokeny a kódy pozvánek serveru dodávaného s Glaukopis.
credits-what-libc = Drží čtení PDF, ve vlastním procesu, v mezích času a paměti, na Linuxu a macOS.
credits-what-windows-sys = Drží čtení PDF, ve vlastním procesu, v mezích času a paměti a čte obrazovku pro výřez její části, na Windows.
credits-what-pdf-extract = Čte text souborů PDF. Převzat do Glaukopis jako pdf-text a upraven tak, aby udával názvy glyfů.
credits-what-literata = Písmo textů v rozhraní a jedno z písem pro stránky dokumentů.
credits-what-inter = Písmo rozhraní a jedno z písem pro stránky dokumentů.
credits-what-stix = Písmo matematiky v rozhraní a jedno z písem pro vzorce v dokumentech.
credits-what-font = Písmo pro stránky dokumentů.
credits-what-font-widths = Písma pro stránky dokumentů, písmeno po písmenu stejně široká jako Times New Roman, Arial a Courier New.
credits-what-font-formulas = Písmo vzorců v dokumentech.
credits-what-foxit = Písma, která zastupují čtrnáct standardních písem PDF, když se vykreslují soubory PDF a když se sázejí obrázky v PDF.
credits-what-colord-profiles = Profily tiskových strojů, které říkají, jak který tiskne.
credits-what-csl-styles = Citační styly, které jsou součástí Glaukopis, a ty, které se stahují z repozitáře.
credits-what-csl-locales = Slova citací v každém jazyce: „strana“, „kapitola“ a podobně.
credits-what-hyphenation-grc = Kde se slova staré řečtiny smějí na konci řádku dělit.
credits-what-hyphenation-ro = Kde se slova rumunštiny smějí na konci řádku dělit.
credits-what-ordboka = Slova slovníků norského bokmålu a nynorsku, které jsou součástí Glaukopis.
credits-what-ordbank = Tvary slov ve slovnících norštiny a slova, která Bokmålsordboka a Nynorskordboka vynechávají.
credits-what-spell-norwegian = Pravidla slovníků norštiny.
credits-what-spelling-en-us = Slovník americké angličtiny, ze serveru jazykových balíčků.
credits-what-spelling-en-gb = Slovník britské angličtiny, ze serveru jazykových balíčků.
credits-what-spelling-sv = Slovník švédštiny, ze serveru jazykových balíčků.
credits-what-spelling-da = Slovník dánštiny, ze serveru jazykových balíčků.
credits-what-spelling-de = Slovník němčiny, ze serveru jazykových balíčků.
credits-what-spelling-fr = Slovník francouzštiny, ze serveru jazykových balíčků.
credits-what-spelling-it = Slovník italštiny, ze serveru jazykových balíčků.
credits-what-tessdata = Data, jimiž Tesseract čte jednotlivé jazyky, ze serveru jazykových balíčků.
credits-what-pandoc = Načítá soubory z Wordu a jiných formátů a vytváří dokumenty jako Word, OpenDocument, LaTeX, HTML a EPUB.
credits-what-tesseract = Čte text skenů a obrázků.
credits-what-poppler = Vykresluje stránky souborů PDF, které jinak vykreslit nelze, aby se dal číst jejich text.
credits-what-latex = Vytváří soubory PDF z dokumentu vytvořeného jako LaTeX, pomocí LuaLaTeXu, XeLaTeXu nebo pdfLaTeXu.
credits-what-lucide = Ikony rozhraní.
credits-what-feather = Některé ikony Lucide jsou nakresleny podle ikon Feather.
credits-name-owl = Sova Glaukopis
credits-what-owl = Znak a ikona Glaukopis: sova Athény, kterou nakreslil Robert Emil Berge podle fotografie athénské tetradrachmy. Kdo kresbu použije, uvede jej jako jejího autora a Classical Numismatic Group, Inc. (http://www.cngcoins.com) jako zdroj předlohy.
credits-what-owl-photo = Fotografie, podle níž je sova nakreslena: athénská tetradrachma z let 454–404 př. n. l., od Classical Numismatic Group, Inc. (http://www.cngcoins.com).

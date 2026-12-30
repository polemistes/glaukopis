# The credits of Glaukopis: what it is built on and comes with, with their
# licences, in the window that a button in the About section of the
# settings opens. The names of the projects and their licences are not
# translated: they are in src/lib/settings/credits.ts.

credits-button = Bidrag og lisensar …
credits-title = Bidrag og lisensar
credits-own-licence = Glaukopis er fri programvare under GNU General Public License, versjon 3 eller seinare (GPL-3.0-or-later). Det byggjer på arbeidet i prosjekta nedanfor, under lisensane dei gir.
# Before the authors of a project, where its licence asks for them to be named.
credits-by = Av { $who }
# What a name stands for, when it is a link: "Opens { $url }".
credits-open = Opnar { $url }

## The groups

credits-group-built-on = Det byggjer på
credits-group-copied = Kode teken inn i det
credits-group-fonts = Skrifter
credits-group-data = Stilar, ordbøker og andre data
credits-group-programs = Program det arbeider med, der dei er installerte
credits-group-icons = Ikon
credits-group-owl = Ugla
credits-group-lookup = Kvar referansar blir slått opp
credits-lookup-about = DOI-ar hos doi.org, Crossref og DataCite; bøker i katalogane til K10plus, dei norske fagbiblioteka, Deutsche Nationalbibliothek og Library of Congress; førehandstrykk hos arXiv; medisinsk litteratur hos PubMed. Berre det du skriv inn i oppslaget, blir sendt til dei.

## What each is to Glaukopis

credits-what-tauri = Ramma rundt programmet: vindauget, og vegen mellom grensesnittet og resten.
credits-what-tauri-plugins = Vindauga for å velje filer og mapper, for å opne filer og adresser i andre program, og eit nytt vindauge når Glaukopis blir starta på nytt.
credits-what-webkitgtk = Nettmotoren grensesnittet blir vist i, på Linux. Den er ein del av systemet, ikkje av Glaukopis.
credits-what-gtk = Kva som blir av vindauget og sida på Linux, for loggen.
credits-what-zbus = Vindauget til systemet for å velje eit program å opne ei fil i, og lesinga av skjermen gjennom skrivebordsportalen, på Linux.
credits-what-x11-dl = Les skjermen, for å klippe ut ein del av den, på Linux med X11.
credits-what-core-graphics = Kvar skjermane står, for å klippe ut ein del av skjermen, på macOS.
credits-what-core-foundation = Les vindauga på skjermen, for å klippe ut ein del av den, på macOS.
credits-what-svelte = Grensesnittet er skrive med det.
credits-what-prosemirror = Redigeringa av tekstar.
credits-what-yjs = Tek vare på dokumenta, slik at endringar kan angrast og delast med andre medan dei blir gjorde.
credits-what-y-prosemirror = Knyter redigeringa av tekstar til det som blir lagra i dokumentet.
credits-what-y-protocols = Måten endringar i eit delt dokument går til og frå tenaren på.
credits-what-lib0 = Små verktøy som Yjs er bygd med, og som grensesnittet bruker når det skriv til tenaren.
credits-what-yrs = Tek vare på delte dokument i tenaren som følgjer med Glaukopis.
credits-what-fractional-indexing = Held orden på rekkjefølgja av element og delar når fleire flyttar dei samtidig.
credits-what-fluent-js = Orda i grensesnittet, på alle språk.
credits-what-fluent-rs = Orda i kjernen, på alle språk, og kontrollen av eigne ord.
credits-what-pluralrules = Kva form av eit ord som høyrer til eit tal, på kvart språk.
credits-what-unic-langid = Les namna på språk.
credits-what-sys-locale = Finn ut kva språk systemet har.
credits-what-typst = Hentar bokstavane frå skriftene og set formlane.
credits-what-krilla = Skriv PDF-filene.
credits-what-comemo = Hugsar det Typst har rekna ut, slik at sidene blir sette fort på nytt.
credits-what-moxcms = Gjer fargane i eit dokument om til fargane ei trykkpresse trykkjer med.
# The licence asks for the words about the Independent JPEG Group as they stand.
credits-what-jpeg-encoder = Skriv fotografi i fargane til ei trykkpresse. This software is based in part on the work of the Independent JPEG Group.
credits-what-hayro = Teiknar sidene i PDF-filer, for å lese teksten i dei og vise dei, og les bileta i ein PDF som blir gjord mindre.
credits-what-fax = Skriv svart-kvite bilete som faks, for å gjere PDF-filer mindre.
credits-what-lopdf = Les og skriv PDF-filer, for teksten ein PDF har og teksten som blir lagd over ei skanning.
credits-what-flate2 = Pakkar ut det PDF-filer har pakka saman, berre så langt som til ei grense, slik at ei lita fil ikkje kan fylle minnet.
credits-what-pdf-text-part = Les skriftene og teiknkarta i PDF-filer, for koden frå pdf-extract som er teken inn i Glaukopis.
credits-what-image = Les og skriv bilete.
credits-what-rusqlite = Les databasen til Zotero, for å importere referansane.
credits-what-sqlite = Databasen Zotero har referansane sine i, lesen via rusqlite. Kompilert inn på Windows og macOS; på Linux den som følgjer med systemet.
credits-what-roxmltree = Les XML: referansestilar, Word-filer og det katalogane sender.
credits-what-zip = Les og skriv Word- og OpenDocument-filer, dokument som filer og språkpakkar.
credits-what-calamine = Les rekneark, for tabellar som blir henta inn.
credits-what-kamadak-exif = Les når og kvar eit fotografi vart teke.
credits-what-img-parts = Tek ut av eit bilete det fila seier om seg sjølv, til anonymiserte dokument.
credits-what-onenote-parser = Les OneNote sine eigne filer, for notat som blir henta inn derifrå.
credits-what-typed-path = Gir lesaren av filene til OneNote stien til ei fil.
credits-what-encoding-rs = Les tekst i teiknkodingane eldre filer har.
credits-what-spellbook = Kontrollerer stavinga, med ordbøker for Hunspell.
credits-what-icu = Veit kva kvart teikn er, for å finne orda, og kvar ei linje kan slutte.
credits-what-unicode-segmentation = Skil orda i ein tekst frå kvarandre, for å dele dei.
credits-what-hypher = Veit kvar ord kan delast, på mange språk.
credits-what-ttf-parser = Les det ei skrift seier om seg sjølv.
credits-what-resvg = Teiknar SVG-bilete, for å finne omrisset av dei.
credits-what-unicode-normalization = Fører bokstavar med teikn over eller under til éi form, slik at det går an å finne og samanlikne dei.
credits-what-strsim = Kor like to namn eller titlar er, for å finne duplikat.
credits-what-ureq = Snakkar med tenestene referansar blir slått opp hos, og med tenaren for språkpakkar.
credits-what-sha2 = Skil filer frå kvarandre etter det dei inneheld, og finn filene til notat som er henta inn frå Evernote.
credits-what-base64 = Overfører bilete og filer som tekst.
credits-what-serde = Les og skriv dataa til Glaukopis som JSON.
credits-what-uuid = Gir alt som blir lagra, eit eige namn.
credits-what-time = Datoar og klokkeslett.
credits-what-tempfile = Skriv filer trygt, via ei fil ved sida av.
credits-what-tracing = Loggen over det programmet gjer.
credits-what-thiserror = Feila i tenaren som følgjer med Glaukopis.
credits-what-tokio = Driv tenaren som følgjer med Glaukopis, til å dele dokument gjennom.
credits-what-axum = Svarer dei som koplar seg til tenaren som følgjer med Glaukopis.
credits-what-futures = Arbeider med det tenaren får og sender, etter kvart som det kjem.
credits-what-clap = Les det tenaren som følgjer med Glaukopis, blir starta med.
credits-what-getrandom = Lagar tilgangsnøklane og invitasjonskodane til tenaren som følgjer med Glaukopis.
credits-what-libc = Held lesinga av ein PDF, i ein eigen prosess, innanfor grenser for tid og minne, på Linux og macOS.
credits-what-windows-sys = Held lesinga av ein PDF, i ein eigen prosess, innanfor grenser for tid og minne, og les skjermen for å klippe ut ein del av den, på Windows.
credits-what-pdf-extract = Les teksten i PDF-filer. Teken inn i Glaukopis som pdf-text og endra, slik at den gir namna på glyfane.
credits-what-literata = Skrifta for tekstar i grensesnittet, og ei for sidene i dokument.
credits-what-inter = Skrifta i grensesnittet, og ei for sidene i dokument.
credits-what-stix = Skrifta for matematikk i grensesnittet, og ei for formlane i dokument.
credits-what-font = Ei skrift for sidene i dokument.
credits-what-font-widths = Skrifter for sidene i dokument, like breie, bokstav for bokstav, som Times New Roman, Arial og Courier New.
credits-what-font-formulas = Skrifta for formlar i dokument.
credits-what-foxit = Skriftene som blir brukte i staden for dei fjorten standardskriftene i PDF, når PDF-filer blir teikna og når bilete i PDF blir sette.
credits-what-colord-profiles = Profilane til trykkpresser, som seier korleis kvar av dei trykkjer.
credits-what-csl-styles = Referansestilane som følgjer med Glaukopis, og dei som blir henta frå samlinga.
credits-what-csl-locales = Orda i kjeldetilvisingar på kvart språk: «side», «kapittel» og liknande.
credits-what-hyphenation-grc = Kvar orda i gammalgresk kan delast ved slutten av ei linje.
credits-what-hyphenation-ro = Kvar orda i rumensk kan delast ved slutten av ei linje.
credits-what-ordboka = Orda i ordbøkene for norsk bokmål og nynorsk, som følgjer med Glaukopis.
credits-what-ordbank = Bøyingane av orda i ordbøkene for norsk, og orda som Bokmålsordboka og Nynorskordboka ikkje har med.
credits-what-spell-norwegian = Reglane i ordbøkene for norsk.
credits-what-spelling-en-us = Ordboka for amerikansk engelsk, frå tenaren for språkpakkar.
credits-what-spelling-en-gb = Ordboka for britisk engelsk, frå tenaren for språkpakkar.
credits-what-spelling-sv = Ordboka for svensk, frå tenaren for språkpakkar.
credits-what-spelling-da = Ordboka for dansk, frå tenaren for språkpakkar.
credits-what-spelling-de = Ordboka for tysk, frå tenaren for språkpakkar.
credits-what-spelling-fr = Ordboka for fransk, frå tenaren for språkpakkar.
credits-what-spelling-it = Ordboka for italiensk, frå tenaren for språkpakkar.
credits-what-tessdata = Det Tesseract les kvart språk med, frå tenaren for språkpakkar.
credits-what-pandoc = Hentar inn filer frå Word og andre format, og lagar dokument som Word, OpenDocument, LaTeX, HTML og EPUB.
credits-what-tesseract = Les teksten i skanningar og bilete.
credits-what-poppler = Teiknar sidene i PDF-filer som ikkje kan teiknast på anna vis, for å lese teksten i dei.
credits-what-latex = Lagar PDF-filer av dokument som blir eksporterte som LaTeX, med LuaLaTeX, XeLaTeX eller pdfLaTeX.
credits-what-lucide = Ikona i grensesnittet.
credits-what-feather = Nokre av ikona i Lucide er teikna etter dei i Feather.
credits-name-owl = Ugla i Glaukopis
credits-what-owl = Merket og ikonet til Glaukopis: ugla til Athene, teikna av Robert Emil Berge etter eit fotografi av ein athensk tetradrakme. Den som bruker teikninga, nemner han som den som teikna den, og Classical Numismatic Group, Inc. (http://www.cngcoins.com) som kjelda til det den er teikna etter.
credits-what-owl-photo = Fotografiet ugla er teikna etter: ein athensk tetradrakme frå 454–404 f.Kr., frå Classical Numismatic Group, Inc. (http://www.cngcoins.com).

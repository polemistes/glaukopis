# The credits of Glaukopis: what it is built on and comes with, with their
# licences, in the window that a button in the About section of the
# settings opens. The names of the projects and their licences are not
# translated: they are in src/lib/settings/credits.ts.

credits-button = Bidrag og lisenser …
credits-title = Bidrag og lisenser
credits-own-licence = Glaukopis er fri programvare under GNU General Public License, versjon 3 eller senere (GPL-3.0-or-later). Det bygger på arbeidet i prosjektene nedenfor, under lisensene de gir.
# Before the authors of a project, where its licence asks for them to be named.
credits-by = Av { $who }
# What a name stands for, when it is a link: "Opens { $url }".
credits-open = Åpner { $url }

## The groups

credits-group-built-on = Det bygger på
credits-group-copied = Kode tatt inn i det
credits-group-fonts = Skrifter
credits-group-data = Stiler, ordbøker og andre data
credits-group-programs = Programmer det arbeider med, der de er installert
credits-group-icons = Ikoner
credits-group-owl = Uglen
credits-group-lookup = Hvor referanser slås opp
credits-lookup-about = DOI-er hos doi.org, Crossref og DataCite; bøker i katalogene til K10plus, de norske fagbibliotekene, Deutsche Nationalbibliothek og Library of Congress; forhåndstrykk hos arXiv; medisinsk litteratur hos PubMed. Bare det du skriver inn i oppslaget, sendes til dem.

## What each is to Glaukopis

credits-what-tauri = Rammen rundt programmet: vinduet, og veien mellom grensesnittet og resten.
credits-what-tauri-plugins = Vinduene for å velge filer og mapper, å åpne filer og adresser i andre programmer, og et nytt vindu når Glaukopis startes på nytt.
credits-what-webkitgtk = Nettmotoren grensesnittet vises i, på Linux. Den er en del av systemet, ikke av Glaukopis.
credits-what-gtk = Hva som blir av vinduet og siden på Linux, for loggen.
credits-what-zbus = Systemets vindu for å velge et program å åpne en fil i, og lesingen av skjermen gjennom skrivebordsportalen, på Linux.
credits-what-x11-dl = Leser skjermen, for å klippe ut en del av den, på Linux med X11.
credits-what-core-graphics = Hvor skjermene står, for å klippe ut en del av skjermen, på macOS.
credits-what-core-foundation = Leser vinduene på skjermen, for å klippe ut en del av den, på macOS.
credits-what-svelte = Grensesnittet er skrevet med det.
credits-what-prosemirror = Redigeringen av tekster.
credits-what-yjs = Tar vare på dokumentene, slik at endringer kan angres og deles med andre mens de gjøres.
credits-what-y-prosemirror = Knytter redigeringen av tekster til det som lagres i dokumentet.
credits-what-y-protocols = Måten endringer i et delt dokument går til og fra serveren.
credits-what-lib0 = Små verktøy som Yjs er bygd med, og som grensesnittet bruker når det skriver til serveren.
credits-what-yrs = Tar vare på delte dokumenter i serveren som følger med Glaukopis.
credits-what-fractional-indexing = Holder orden på rekkefølgen av elementer og deler når flere flytter dem samtidig.
credits-what-fluent-js = Ordene i grensesnittet, på alle språk.
credits-what-fluent-rs = Ordene i kjernen, på alle språk, og kontrollen av egne ord.
credits-what-pluralrules = Hvilken form av et ord som hører til et tall, på hvert språk.
credits-what-unic-langid = Leser navnene på språk.
credits-what-sys-locale = Finner ut hvilket språk systemet har.
credits-what-typst = Henter bokstavene fra skriftene og setter formlene.
credits-what-krilla = Skriver PDF-filene.
credits-what-comemo = Husker det Typst har regnet ut, slik at sidene settes raskt på nytt.
credits-what-moxcms = Gjør fargene i et dokument om til fargene en trykkpresse trykker med.
# The licence asks for the words about the Independent JPEG Group as they stand.
credits-what-jpeg-encoder = Skriver fotografier i fargene til en trykkpresse. This software is based in part on the work of the Independent JPEG Group.
credits-what-hayro = Tegner sidene i PDF-filer, for å lese teksten i dem og vise dem, og leser bildene i en PDF som gjøres mindre.
credits-what-fax = Skriver svart-hvite bilder som faks, for å gjøre PDF-filer mindre.
credits-what-lopdf = Leser og skriver PDF-filer, for teksten en PDF har og teksten som legges over en skanning.
credits-what-flate2 = Pakker ut det PDF-filer har pakket sammen, bare så langt som til en grense, slik at en liten fil ikke kan fylle minnet.
credits-what-pdf-text-part = Leser skriftene og tegnkartene i PDF-filer, for koden fra pdf-extract som er tatt inn i Glaukopis.
credits-what-image = Leser og skriver bilder.
credits-what-rusqlite = Leser databasen til Zotero, for å importere referansene.
credits-what-sqlite = Databasen Zotero har referansene sine i, lest via rusqlite. Kompilert inn på Windows og macOS; på Linux brukes systemets.
credits-what-roxmltree = Leser XML: referansestiler, Word-filer og det katalogene sender.
credits-what-zip = Leser og skriver Word- og OpenDocument-filer, dokumenter som filer og språkpakker.
credits-what-calamine = Leser regneark, for tabeller som hentes inn.
credits-what-kamadak-exif = Leser når og hvor et fotografi ble tatt.
credits-what-img-parts = Tar ut av et bilde det filen sier om seg selv, til anonymiserte dokumenter.
credits-what-onenote-parser = Leser OneNotes egne filer, for notater som hentes inn derfra.
credits-what-typed-path = Gir leseren av OneNotes filer stien til en fil.
credits-what-encoding-rs = Leser tekst i tegnkodingene eldre filer har.
credits-what-spellbook = Kontrollerer stavingen, med ordbøker for Hunspell.
credits-what-icu = Vet hva hvert tegn er, for å finne ordene, og hvor en linje kan slutte.
credits-what-unicode-segmentation = Skiller ordene i en tekst fra hverandre, for å dele dem.
credits-what-hypher = Vet hvor ord kan deles, på mange språk.
credits-what-ttf-parser = Leser det en skrift sier om seg selv.
credits-what-resvg = Tegner SVG-bilder, for å finne omrisset av dem.
credits-what-unicode-normalization = Fører bokstaver med tegn over eller under til én form, slik at det går an å finne og sammenligne dem.
credits-what-strsim = Hvor like to navn eller titler er, for å finne duplikater.
credits-what-ureq = Snakker med tjenestene referanser slås opp hos, og med serveren for språkpakker.
credits-what-sha2 = Skiller filer fra hverandre etter det de inneholder, og finner filene til notater hentet inn fra Evernote.
credits-what-base64 = Overfører bilder og filer som tekst.
credits-what-serde = Leser og skriver dataene til Glaukopis som JSON.
credits-what-uuid = Gir alt som lagres et eget navn.
credits-what-time = Datoer og klokkeslett.
credits-what-tempfile = Skriver filer trygt, via en fil ved siden av.
credits-what-tracing = Loggen over det programmet gjør.
credits-what-thiserror = Feilene i serveren som følger med Glaukopis.
credits-what-tokio = Driver serveren som følger med Glaukopis, til å dele dokumenter gjennom.
credits-what-axum = Svarer dem som kobler seg til serveren som følger med Glaukopis.
credits-what-futures = Arbeider med det serveren får og sender, etter hvert som det kommer.
credits-what-clap = Leser det serveren som følger med Glaukopis, startes med.
credits-what-getrandom = Lager nøklene og invitasjonskodene til serveren som følger med Glaukopis.
credits-what-libc = Holder lesingen av en PDF, i en egen prosess, innenfor grenser for tid og minne, på Linux og macOS.
credits-what-windows-sys = Holder lesingen av en PDF, i en egen prosess, innenfor grenser for tid og minne, og leser skjermen for å klippe ut en del av den, på Windows.
credits-what-pdf-extract = Leser teksten i PDF-filer. Tatt inn i Glaukopis som pdf-text og endret, slik at den gir navnene på glyfene.
credits-what-literata = Skriften for tekster i grensesnittet, og en for sidene i dokumenter.
credits-what-inter = Skriften i grensesnittet, og en for sidene i dokumenter.
credits-what-stix = Skriften for matematikk i grensesnittet, og en for formlene i dokumenter.
credits-what-font = En skrift for sidene i dokumenter.
credits-what-font-widths = Skrifter for sidene i dokumenter, like brede, bokstav for bokstav, som Times New Roman, Arial og Courier New.
credits-what-font-formulas = Skriften for formler i dokumenter.
credits-what-foxit = Skriftene som brukes i stedet for de fjorten standardskriftene i PDF, når PDF-filer tegnes og når bilder i PDF settes.
credits-what-colord-profiles = Profilene til trykkpresser, som sier hvordan hver av dem trykker.
credits-what-csl-styles = Referansestilene som følger med Glaukopis, og de som hentes fra samlingen.
credits-what-csl-locales = Ordene i kildehenvisninger på hvert språk: «side», «kapittel» og lignende.
credits-what-hyphenation-grc = Hvor ordene i gammelgresk kan deles ved slutten av en linje.
credits-what-hyphenation-ro = Hvor ordene i rumensk kan deles ved slutten av en linje.
credits-what-ordboka = Ordene i ordbøkene for norsk bokmål og nynorsk, som følger med Glaukopis.
credits-what-ordbank = Bøyningene av ordene i ordbøkene for norsk, og ordene som Bokmålsordboka og Nynorskordboka ikke har med.
credits-what-spell-norwegian = Reglene i ordbøkene for norsk.
credits-what-spelling-en-us = Ordboken for amerikansk engelsk, fra serveren for språkpakker.
credits-what-spelling-en-gb = Ordboken for britisk engelsk, fra serveren for språkpakker.
credits-what-spelling-sv = Ordboken for svensk, fra serveren for språkpakker.
credits-what-spelling-da = Ordboken for dansk, fra serveren for språkpakker.
credits-what-spelling-de = Ordboken for tysk, fra serveren for språkpakker.
credits-what-spelling-fr = Ordboken for fransk, fra serveren for språkpakker.
credits-what-spelling-it = Ordboken for italiensk, fra serveren for språkpakker.
credits-what-tessdata = Det Tesseract leser hvert språk med, fra serveren for språkpakker.
credits-what-pandoc = Henter inn filer fra Word og andre formater, og lager dokumenter som Word, OpenDocument, LaTeX, HTML og EPUB.
credits-what-tesseract = Leser teksten i skanninger og bilder.
credits-what-poppler = Tegner sidene i PDF-filer som ikke kan tegnes ellers, for å lese teksten i dem.
credits-what-latex = Lager PDF-filer av dokumenter som eksporteres som LaTeX, med LuaLaTeX, XeLaTeX eller pdfLaTeX.
credits-what-lucide = Ikonene i grensesnittet.
credits-what-feather = Noen av ikonene i Lucide er tegnet etter dem i Feather.
credits-name-owl = Uglen i Glaukopis
credits-what-owl = Merket og ikonet til Glaukopis: Athenes ugle, tegnet av Robert Emil Berge etter et fotografi av en athensk tetradrakme. Den som bruker tegningen, nevner ham som den som tegnet den, og Classical Numismatic Group, Inc. (http://www.cngcoins.com) som kilden til det den er tegnet etter.
credits-what-owl-photo = Fotografiet uglen er tegnet etter: en athensk tetradrakme fra 454–404 f.Kr., fra Classical Numismatic Group, Inc. (http://www.cngcoins.com).

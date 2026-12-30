# The credits of Glaukopis: what it is built on and comes with, with their
# licences, in the window that a button in the About section of the
# settings opens. The names of the projects and their licences are not
# translated: they are in src/lib/settings/credits.ts.

credits-button = Medverkande och licenser…
credits-title = Medverkande och licenser
credits-own-licence = Glaukopis är fri programvara under GNU General Public License, version 3 eller senare (GPL-3.0-or-later). Det är gjort med arbete från projekten nedan, under de licenser de ger.
# Before the authors of a project, where its licence asks for them to be named.
credits-by = Av { $who }
# What a name stands for, when it is a link: "Opens { $url }".
credits-open = Öppnar { $url }

## The groups

credits-group-built-on = Vad det bygger på
credits-group-copied = Kod som tagits in i det
credits-group-fonts = Typsnitt
credits-group-data = Stilar, ordlistor och andra data
credits-group-programs = Program det arbetar med, där de är installerade
credits-group-icons = Ikoner
credits-group-owl = Ugglan
credits-group-lookup = Där referenser slås upp
credits-lookup-about = DOI:er hos doi.org, Crossref och DataCite; böcker i katalogerna K10plus, de norska akademiska bibliotekens, Deutsche Nationalbibliotheks och Library of Congress; preprints hos arXiv; medicinsk litteratur hos PubMed. Bara det du skriver i uppslagningen skickas till dem.

## What each is to Glaukopis

credits-what-tauri = Programmets ram: dess fönster, och vägen mellan gränssnittet och resten.
credits-what-tauri-plugins = Fönstren där filer och mappar väljs, öppnandet av filer och adresser i andra program, och ett nytt fönster när Glaukopis startas igen.
credits-what-webkitgtk = Webbmotorn som gränssnittet visas i, på Linux. Den är en del av systemet, inte av Glaukopis.
credits-what-gtk = Vad som blir av fönstret och sidan på Linux, för loggen.
credits-what-zbus = Systemets fönster för att välja ett program att öppna en fil i, och läsningen av skärmen genom skrivbordets portal, på Linux.
credits-what-x11-dl = Läser skärmen, för en del av den som klipps ut, på Linux med X11.
credits-what-core-graphics = Skärmarnas lägen, för en del av skärmen som klipps ut, på macOS.
credits-what-core-foundation = Fönstren på skärmen som läses, för en del av den som klipps ut, på macOS.
credits-what-svelte = Gränssnittet är skrivet med det.
credits-what-prosemirror = Redigeraren för texter.
credits-what-yjs = Lagrar dokumenten, så att ändringar kan ångras och delas med andra medan de görs.
credits-what-y-prosemirror = Kopplar ihop textredigeraren med det som lagras i ett dokument.
credits-what-y-protocols = Hur ändringar i ett delat dokument går till och från servern.
credits-what-lib0 = Små verktyg som Yjs är byggt med, och som gränssnittet skriver det det skickar till servern med.
credits-what-yrs = Lagrar delade dokument i servern som följer med Glaukopis.
credits-what-fractional-indexing = Håller reda på ordningen mellan element och delar när flera personer flyttar dem samtidigt.
credits-what-fluent-js = Gränssnittets ord, på alla språk.
credits-what-fluent-rs = Kärnans ord, på alla språk, och kontrollen av ord du själv har ändrat.
credits-what-pluralrules = Vilken form av ett ord som hör till ett tal, på varje språk.
credits-what-unic-langid = Läser namnen på språk.
credits-what-sys-locale = Tar reda på systemets språk.
credits-what-typst = Ger bokstäverna i deras typsnitt och sätter formlerna.
credits-what-krilla = Skriver PDF-filerna.
credits-what-comemo = Minns vad Typst har räknat ut, så att sidor sätts om snabbt.
credits-what-moxcms = Gör om ett dokuments färger till tryckfärgerna i en tryckpress.
# The licence asks for the words about the Independent JPEG Group as they stand.
credits-what-jpeg-encoder = Skriver fotografier med tryckfärgerna i en tryckpress. This software is based in part on the work of the Independent JPEG Group.
credits-what-hayro = Ritar upp sidorna i PDF-filer, för att läsa deras text och för att visa dem, och läser bilderna i en PDF som görs mindre.
credits-what-fax = Skriver svartvita bilder som fax, för att göra PDF-filer mindre.
credits-what-lopdf = Läser och skriver PDF-filer, för den text en PDF har och för texten som läggs över en inskanning.
credits-what-flate2 = Packar upp det som PDF-filer har packat, bara upp till en gräns, så att en liten fil inte kan fylla minnet.
credits-what-pdf-text-part = Läser typsnitten och teckentabellerna i PDF-filer, för den kod ur pdf-extract som tagits in i Glaukopis.
credits-what-image = Läser och skriver bilder.
credits-what-rusqlite = Läser Zoteros databas, för att importera dess referenser.
credits-what-sqlite = Databasen som Zotero har sina referenser i, läst genom rusqlite. Följer med i programmet på Windows och macOS; på Linux används systemets.
credits-what-roxmltree = Läser XML: referensstilar, Word-filer och det som kataloger skickar.
credits-what-zip = Läser och skriver Word- och OpenDocument-filer, dokument som filer och språkpaket.
credits-what-calamine = Läser kalkylblad, för tabeller som hämtas in.
credits-what-kamadak-exif = Läser när och var ett fotografi togs.
credits-what-img-parts = Tar bort ur en bild det som dess fil säger om sig själv, för anonymiserade dokument.
credits-what-onenote-parser = Läser OneNotes egna filer, för anteckningar som hämtas in därifrån.
credits-what-typed-path = Ger läsaren av OneNotes filer sökvägen till en fil.
credits-what-encoding-rs = Läser text i de teckenkodningar som äldre filer har.
credits-what-spellbook = Kontrollerar stavningen, med ordlistor för Hunspell.
credits-what-icu = Vet vad varje tecken är, för att hitta ord, och var en rad får brytas.
credits-what-unicode-segmentation = Skiljer orden i en text åt, för att avstava dem.
credits-what-hypher = Vet var ord får avstavas, på många språk.
credits-what-ttf-parser = Läser vad ett typsnitt säger om sig självt.
credits-what-resvg = Ritar SVG-bilder, för att hitta deras konturer.
credits-what-unicode-normalization = Ger bokstäver med diakritiska tecken en och samma form, så att de hittas och kan jämföras.
credits-what-strsim = Hur lika två namn eller titlar är, för att hitta dubbletter.
credits-what-ureq = Talar med tjänsterna där referenser slås upp, och med servern för språkpaket.
credits-what-sha2 = Skiljer filer åt efter vad de innehåller, och hittar filerna till anteckningar som hämtats in från Evernote.
credits-what-base64 = Överför bilder och filer som text.
credits-what-serde = Läser och skriver Glaukopis data som JSON.
credits-what-uuid = Ger allt som sparas ett eget namn.
credits-what-time = Datum och tider.
credits-what-tempfile = Skriver filer säkert, genom en fil bredvid dem.
credits-what-tracing = Loggen över vad programmet gör.
credits-what-thiserror = Felen i servern som följer med Glaukopis.
credits-what-tokio = Kör servern som följer med Glaukopis, för att dela dokument.
credits-what-axum = Svarar dem som ansluter till servern som följer med Glaukopis.
credits-what-futures = Hanterar det servern får och skickar, efter hand som det kommer.
credits-what-clap = Läser vad servern som följer med Glaukopis startas med.
credits-what-getrandom = Gör nycklarna och inbjudningskoderna för servern som följer med Glaukopis.
credits-what-libc = Håller läsningen av en PDF, i en egen process, inom gränser för tid och minne, på Linux och macOS.
credits-what-windows-sys = Håller läsningen av en PDF, i en egen process, inom gränser för tid och minne, och läser skärmen för en del av den som klipps ut, på Windows.
credits-what-pdf-extract = Läser texten i PDF-filer. Har tagits in i Glaukopis som pdf-text och ändrats, så att den ger namnen på glyferna.
credits-what-literata = Typsnittet för texter i gränssnittet, och ett för dokumentens sidor.
credits-what-inter = Gränssnittets typsnitt, och ett för dokumentens sidor.
credits-what-stix = Typsnittet för matematik i gränssnittet, och ett för dokumentens formler.
credits-what-font = Ett typsnitt för dokumentens sidor.
credits-what-font-widths = Typsnitt för dokumentens sidor, lika breda, bokstav för bokstav, som Times New Roman, Arial och Courier New.
credits-what-font-formulas = Typsnittet för formler i dokument.
credits-what-foxit = Typsnitten som står i stället för PDF:s fjorton standardtypsnitt, när PDF-filer ritas upp och när bilder i PDF sätts.
credits-what-colord-profiles = Tryckpressarnas profiler, som säger hur var och en trycker.
credits-what-csl-styles = Referensstilarna som följer med Glaukopis, och de som hämtas från CSL-projektets förråd.
credits-what-csl-locales = Källhänvisningarnas ord på varje språk: ”sida”, ”kapitel” och liknande.
credits-what-hyphenation-grc = Var ord på klassisk grekiska får avstavas i slutet av en rad.
credits-what-hyphenation-ro = Var ord på rumänska får avstavas i slutet av en rad.
credits-what-ordboka = Orden i ordlistorna för norskt bokmål och nynorska, som följer med Glaukopis.
credits-what-ordbank = Böjningarna av orden i ordlistorna för norska, och de ord som Bokmålsordboka och Nynorskordboka utelämnar.
credits-what-spell-norwegian = Reglerna i ordlistorna för norska.
credits-what-spelling-en-us = Ordlistan för amerikansk engelska, från servern för språkpaket.
credits-what-spelling-en-gb = Ordlistan för brittisk engelska, från servern för språkpaket.
credits-what-spelling-sv = Ordlistan för svenska, från servern för språkpaket.
credits-what-spelling-da = Ordlistan för danska, från servern för språkpaket.
credits-what-spelling-de = Ordlistan för tyska, från servern för språkpaket.
credits-what-spelling-fr = Ordlistan för franska, från servern för språkpaket.
credits-what-spelling-it = Ordlistan för italienska, från servern för språkpaket.
credits-what-tessdata = Det som Tesseract läser varje språk med, från servern för språkpaket.
credits-what-pandoc = Hämtar in filer från Word och andra format, och gör dokument som Word, OpenDocument, LaTeX, HTML och EPUB.
credits-what-tesseract = Läser texten i inskanningar och bilder.
credits-what-poppler = Ritar upp sidorna i PDF-filer som inte kan ritas upp på annat sätt, för att läsa deras text.
credits-what-latex = Gör PDF-filer av den LaTeX som ett dokument görs som, med LuaLaTeX, XeLaTeX eller pdfLaTeX.
credits-what-lucide = Gränssnittets ikoner.
credits-what-feather = En del av Lucides ikoner är ritade efter Feathers.
credits-name-owl = Glaukopis uggla
credits-what-owl = Glaukopis märke och ikon: Athenas uggla, ritad av Robert Emil Berge efter ett fotografi av en atensk tetradrachm. Den som använder teckningen anger honom som den som ritade den, och Classical Numismatic Group, Inc. (http://www.cngcoins.com) som källan till det den är ritad efter.
credits-what-owl-photo = Fotografiet som ugglan är ritad efter: en atensk tetradrachm från 454–404 f.Kr., av Classical Numismatic Group, Inc. (http://www.cngcoins.com).

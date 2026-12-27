# The credits of Glaukopis: what it is built on and comes with, with their
# licences, in the window that a button in the About section of the
# settings opens. The names of the projects and their licences are not
# translated: they are in src/lib/settings/credits.ts.

credits-button = Credits and licences…
credits-title = Credits and licences
credits-own-licence = Glaukopis is free software under the GNU General Public License, version 3 or later (GPL-3.0-or-later). It is made with the work of the projects below, under the licences they give.
# Before the authors of a project, where its licence asks for them to be named.
credits-by = By { $who }
# What a name stands for, when it is a link: "Opens { $url }".
credits-open = Opens { $url }

## The groups

credits-group-built-on = What it is built on
credits-group-copied = Code taken into it
credits-group-fonts = Fonts
credits-group-data = Styles, dictionaries and other data
credits-group-programs = Programs it works with, where they are installed
credits-group-icons = Icons
credits-group-owl = The owl
credits-group-lookup = Where references are looked up
credits-lookup-about = DOIs at doi.org, Crossref and DataCite; books in the catalogues K10plus, of the Norwegian academic libraries, of the Deutsche Nationalbibliothek and of the Library of Congress; preprints at arXiv; medical literature at PubMed. Only what you type into the lookup is sent to them.

## What each is to Glaukopis

credits-what-tauri = The frame of the application: its window, and the way between the interface and the rest.
credits-what-tauri-plugins = The windows for choosing files and folders, opening files and addresses in other programs, and a new window when Glaukopis is started again.
credits-what-webkitgtk = The web engine the interface is shown in, on Linux. It is a part of the system, not of Glaukopis.
credits-what-gtk = What becomes of the window and of the page on Linux, for the log.
credits-what-zbus = The system’s window for choosing a program to open a file in, and the screen read through the desktop portal, on Linux.
credits-what-x11-dl = The screen read, for a part of it cut, on Linux with X11.
credits-what-core-graphics = The places of the displays, for a part of the screen cut, on macOS.
credits-what-core-foundation = The windows on the screen read, for a part of it cut, on macOS.
credits-what-svelte = The interface is written with it.
credits-what-prosemirror = The editor of texts.
credits-what-yjs = Keeps documents, so that changes can be undone and shared with others as they are made.
credits-what-y-prosemirror = Joins the editor of texts to what a document keeps.
credits-what-y-protocols = The way changes to a shared document go to and from the server.
credits-what-lib0 = Small tools Yjs is built with, and with which the interface writes what it sends to the server.
credits-what-yrs = Keeps shared documents in the server Glaukopis comes with.
credits-what-fractional-indexing = Keeps the order of elements and parts when several people move them at once.
credits-what-fluent-js = The words of the interface, in every language.
credits-what-fluent-rs = The words of the core, in every language, and the checking of words of one's own.
credits-what-pluralrules = Which form of a word goes with a number, in each language.
credits-what-unic-langid = Reads the names of languages.
credits-what-sys-locale = Finds out the language of the system.
credits-what-typst = Gives the letters in their fonts and sets the formulas.
credits-what-krilla = Writes the PDF files.
credits-what-comemo = Remembers what Typst has worked out, so that pages are set again quickly.
credits-what-moxcms = Makes the colours of a document the inks of a printing press.
# The licence asks for the words about the Independent JPEG Group as they stand.
credits-what-jpeg-encoder = Writes photographs in the inks of a printing press. This software is based in part on the work of the Independent JPEG Group.
credits-what-hayro = Draws the pages of PDF files, to read their text and to show them, and reads the images of a PDF that is made smaller.
credits-what-fax = Writes black and white images as fax, to make PDF files smaller.
credits-what-lopdf = Reads and writes PDF files, for the text a PDF has and for the text laid over a scan.
credits-what-flate2 = Unpacks what PDF files hold packed, only as far as a limit, so that a small file cannot fill the memory.
credits-what-pdf-text-part = Reads the fonts and maps of characters of PDF files, for the code of pdf-extract taken into Glaukopis.
credits-what-image = Reads and writes images.
credits-what-rusqlite = Reads the database of Zotero, to import its references.
credits-what-sqlite = The database Zotero keeps its references in, read by way of rusqlite. Compiled in on Windows and macOS; on Linux, the system's.
credits-what-roxmltree = Reads XML: reference styles, Word files and what catalogues send.
credits-what-zip = Reads and writes Word and OpenDocument files, documents as files and language packages.
credits-what-calamine = Reads spreadsheets, for tables brought in.
credits-what-kamadak-exif = Reads when and where a photograph was taken.
credits-what-img-parts = Takes out of an image what its file says of itself, for anonymized documents.
credits-what-onenote-parser = Reads OneNote’s own files, for notes brought in from it.
credits-what-typed-path = Hands the reader of OneNote’s files the path of a file.
credits-what-encoding-rs = Reads text in the encodings older files have.
credits-what-spellbook = Checks spelling, with dictionaries of Hunspell's.
credits-what-icu = Knows what each character is, for finding words, and where a line may end.
credits-what-unicode-segmentation = Tells the words of a text apart, for dividing them.
credits-what-hypher = Knows where words may be divided, in many languages.
credits-what-ttf-parser = Reads what a font says of itself.
credits-what-resvg = Draws SVG images, to find their outlines.
credits-what-unicode-normalization = Brings letters with marks to one form, so that they are found and compared.
credits-what-strsim = How alike two names or titles are, for finding duplicates.
credits-what-ureq = Speaks to the services references are looked up at, and to the server of language packages.
credits-what-sha2 = Tells files apart by what they hold, and finds the files of notes brought in from Evernote.
credits-what-base64 = Carries images and files as text.
credits-what-serde = Reads and writes the data of Glaukopis as JSON.
credits-what-uuid = Gives everything that is kept a name of its own.
credits-what-time = Dates and times.
credits-what-tempfile = Writes files safely, by way of a file beside them.
credits-what-tracing = The log of what the application does.
credits-what-thiserror = The errors of the server Glaukopis comes with.
credits-what-tokio = Runs the server Glaukopis comes with, for sharing documents.
credits-what-axum = Answers those who connect to the server Glaukopis comes with.
credits-what-futures = Works with what the server is sent and sends, as it comes.
credits-what-clap = Reads what the server Glaukopis comes with is started with.
credits-what-getrandom = Makes the tokens and the codes of invitation of the server Glaukopis comes with.
credits-what-libc = Keeps the reading of a PDF, in a process of its own, within bounds of time and memory, on Linux and macOS.
credits-what-windows-sys = Keeps the reading of a PDF, in a process of its own, within bounds of time and memory, and reads the screen for a part of it cut, on Windows.
credits-what-pdf-extract = Reads the text of PDF files. Taken into Glaukopis as pdf-text and changed, so that it gives the names of the glyphs.
credits-what-literata = The font of texts in the interface, and one for the pages of documents.
credits-what-inter = The font of the interface, and one for the pages of documents.
credits-what-stix = The font of mathematics in the interface, and one for the formulas of documents.
credits-what-font = A font for the pages of documents.
credits-what-font-widths = Fonts for the pages of documents, as wide, letter for letter, as Times New Roman, Arial and Courier New.
credits-what-font-formulas = The font of formulas in documents.
credits-what-foxit = The fonts that stand in for the fourteen standard fonts of PDF, when PDF files are drawn and when images in PDF are set.
credits-what-colord-profiles = The profiles of printing presses, which say how each prints.
credits-what-csl-styles = The reference styles that come with Glaukopis, and those fetched from the repository.
credits-what-csl-locales = The words of citations in each language: "page", "chapter" and the like.
credits-what-hyphenation-grc = Where the words of ancient Greek may be divided at the end of a line.
credits-what-hyphenation-ro = Where the words of Romanian may be divided at the end of a line.
credits-what-ordboka = The words of the dictionaries of Norwegian Bokmål and Nynorsk, which come with Glaukopis.
credits-what-ordbank = The inflections of the words of the dictionaries of Norwegian, and the words that Bokmålsordboka and Nynorskordboka leave out.
credits-what-spell-norwegian = The rules of the dictionaries of Norwegian.
credits-what-spelling-en-us = The dictionary of American English, from the server of language packages.
credits-what-spelling-en-gb = The dictionary of British English, from the server of language packages.
credits-what-spelling-sv = The dictionary of Swedish, from the server of language packages.
credits-what-spelling-da = The dictionary of Danish, from the server of language packages.
credits-what-spelling-de = The dictionary of German, from the server of language packages.
credits-what-spelling-fr = The dictionary of French, from the server of language packages.
credits-what-spelling-it = The dictionary of Italian, from the server of language packages.
credits-what-tessdata = What Tesseract reads each language with, from the server of language packages.
credits-what-pandoc = Brings in files from Word and other formats, and makes documents as Word, OpenDocument, LaTeX, HTML and EPUB.
credits-what-tesseract = Reads the text of scans and images.
credits-what-poppler = Draws the pages of PDF files that cannot be drawn otherwise, for reading their text.
credits-what-latex = Makes PDF files of the LaTeX a document is made as, with LuaLaTeX, XeLaTeX or pdfLaTeX.
credits-what-lucide = The icons of the interface.
credits-what-feather = Some of the icons of Lucide are drawn after those of Feather.
credits-name-owl = The owl of Glaukopis
credits-what-owl = The mark and the icon of Glaukopis: the owl of Athena, drawn by Robert Emil Berge after a photograph of an Athenian tetradrachm. Whoever uses the drawing names him as the one who drew it, and Classical Numismatic Group, Inc. (http://www.cngcoins.com) as the source of what it was drawn after.
credits-what-owl-photo = The photograph the owl is drawn after: an Athenian tetradrachm of 454–404 BC, by Classical Numismatic Group, Inc. (http://www.cngcoins.com).

# The credits of Glaukopis: what it is built on and comes with, with their
# licences, in the window that a button in the About section of the
# settings opens. The names of the projects and their licences are not
# translated: they are in src/lib/settings/credits.ts.

credits-button = Riconoscimenti e licenze…
credits-title = Riconoscimenti e licenze
credits-own-licence = Glaukopis è software libero, sotto la GNU General Public License, versione 3 o successiva (GPL-3.0-or-later). È fatto con il lavoro dei progetti qui sotto, secondo le licenze che danno.
# Before the authors of a project, where its licence asks for them to be named.
credits-by = Di { $who }
# What a name stands for, when it is a link: "Opens { $url }".
credits-open = Apre { $url }

## The groups

credits-group-built-on = Su che cosa è costruito
credits-group-copied = Codice incorporato
credits-group-fonts = Font
credits-group-data = Stili, dizionari e altri dati
credits-group-programs = Programmi con cui lavora, dove sono installati
credits-group-icons = Icone
credits-group-owl = La civetta
credits-group-lookup = Dove si cercano i riferimenti
credits-lookup-about = I DOI presso doi.org, Crossref e DataCite; i libri nei cataloghi K10plus, delle biblioteche universitarie norvegesi, della Deutsche Nationalbibliothek e della Library of Congress; i preprint presso arXiv; la letteratura medica presso PubMed. A loro si manda solo ciò che scrivi nella ricerca in rete.

## What each is to Glaukopis

credits-what-tauri = L'ossatura dell'applicazione: la sua finestra, e la via tra l'interfaccia e il resto.
credits-what-tauri-plugins = Le finestre per scegliere file e cartelle, l'apertura di file e indirizzi in altri programmi, e una nuova finestra quando Glaukopis viene riavviato.
credits-what-webkitgtk = Il motore web in cui si mostra l'interfaccia, su Linux. È una parte del sistema, non di Glaukopis.
credits-what-gtk = Ciò che avviene della finestra e della pagina su Linux, per il registro.
credits-what-zbus = La finestra del sistema per scegliere un programma con cui aprire un file, e lo schermo letto attraverso il portale del desktop, su Linux.
credits-what-x11-dl = Lo schermo letto, per ritagliarne una parte, su Linux con X11.
credits-what-core-graphics = Dove stanno gli schermi, per ritagliare una parte dello schermo, su macOS.
credits-what-core-foundation = Le finestre sullo schermo lette, per ritagliarne una parte, su macOS.
credits-what-svelte = L'interfaccia è scritta con esso.
credits-what-prosemirror = L'editor dei testi.
credits-what-yjs = Tiene i documenti, così che le modifiche si possano annullare e condividere con gli altri mentre si fanno.
credits-what-y-prosemirror = Unisce l'editor dei testi a ciò che un documento tiene.
credits-what-y-protocols = Il modo in cui le modifiche a un documento condiviso vanno al server e ne tornano.
credits-what-lib0 = Piccoli strumenti con cui è costruito Yjs, e con cui l'interfaccia scrive ciò che manda al server.
credits-what-yrs = Tiene i documenti condivisi nel server fornito con Glaukopis.
credits-what-fractional-indexing = Tiene l'ordine degli elementi e delle parti quando più persone li spostano insieme.
credits-what-fluent-js = Le parole dell'interfaccia, in ogni lingua.
credits-what-fluent-rs = Le parole del nucleo, in ogni lingua, e il controllo di quelle che si cambiano da sé.
credits-what-pluralrules = Quale forma di una parola va con un numero, in ogni lingua.
credits-what-unic-langid = Legge i nomi delle lingue.
credits-what-sys-locale = Scopre la lingua del sistema.
credits-what-typst = Dà le lettere nei loro font e compone le formule.
credits-what-krilla = Scrive i file PDF.
credits-what-comemo = Ricorda ciò che Typst ha già calcolato, così che le pagine si ricompongano in fretta.
credits-what-moxcms = Trasforma i colori di un documento negli inchiostri di una macchina da stampa.
# The licence asks for the words about the Independent JPEG Group as they stand.
credits-what-jpeg-encoder = Scrive le fotografie negli inchiostri di una macchina da stampa. This software is based in part on the work of the Independent JPEG Group.
credits-what-hayro = Disegna le pagine dei file PDF, per leggerne il testo e per mostrarle, e legge le immagini di un PDF che viene ridotto.
credits-what-fax = Scrive le immagini in bianco e nero come fax, per ridurre i file PDF.
credits-what-lopdf = Legge e scrive i file PDF, per il testo che un PDF ha e per il testo posto sopra una scansione.
credits-what-flate2 = Spacchetta ciò che i file PDF tengono compresso, solo fino a un limite, perché un file piccolo non possa riempire la memoria.
credits-what-pdf-text-part = Legge i font e le mappe dei caratteri dei file PDF, per il codice di pdf-extract incorporato in Glaukopis.
credits-what-image = Legge e scrive le immagini.
credits-what-rusqlite = Legge il database di Zotero, per importarne i riferimenti.
credits-what-sqlite = Il database in cui Zotero tiene i suoi riferimenti, letto per mezzo di rusqlite. Compilato dentro su Windows e macOS; su Linux, quello del sistema.
credits-what-roxmltree = Legge l'XML: gli stili di citazione, i file Word e ciò che mandano i cataloghi.
credits-what-zip = Legge e scrive i file Word e OpenDocument, i documenti come file e i pacchetti linguistici.
credits-what-calamine = Legge i fogli di calcolo, per le tabelle portate dentro.
credits-what-kamadak-exif = Legge quando e dove è stata scattata una fotografia.
credits-what-img-parts = Toglie da un'immagine ciò che il suo file dice di sé, per i documenti resi anonimi.
credits-what-onenote-parser = Legge i file propri di OneNote, per le note portate dentro da lì.
credits-what-typed-path = Dà a chi legge i file di OneNote il percorso di un file.
credits-what-encoding-rs = Legge il testo nelle codifiche dei file più vecchi.
credits-what-spellbook = Controlla l'ortografia, con dizionari di Hunspell.
credits-what-icu = Sa che cosa è ogni carattere, per trovare le parole, e dove una riga può finire.
credits-what-unicode-segmentation = Distingue le parole di un testo, per dividerle.
credits-what-hypher = Sa dove si possono dividere le parole, in molte lingue.
credits-what-ttf-parser = Legge ciò che un font dice di sé.
credits-what-resvg = Disegna le immagini SVG, per trovarne i contorni.
credits-what-unicode-normalization = Riporta a una sola forma le lettere con diacritici, così che si trovino e si confrontino.
credits-what-strsim = Quanto si somigliano due nomi o titoli, per trovare i doppioni.
credits-what-ureq = Parla con i servizi in cui si cercano i riferimenti, e con il server dei pacchetti linguistici.
credits-what-sha2 = Distingue i file da ciò che contengono, e trova i file delle note portate dentro da Evernote.
credits-what-base64 = Porta immagini e file come testo.
credits-what-serde = Legge e scrive i dati di Glaukopis come JSON.
credits-what-uuid = Dà un nome proprio a tutto ciò che si conserva.
credits-what-time = Date e ore.
credits-what-tempfile = Scrive i file con sicurezza, per mezzo di un file accanto.
credits-what-tracing = Il registro di ciò che fa l'applicazione.
credits-what-thiserror = Gli errori del server fornito con Glaukopis.
credits-what-tokio = Fa girare il server fornito con Glaukopis, per condividere i documenti.
credits-what-axum = Risponde a chi si collega al server fornito con Glaukopis.
credits-what-futures = Lavora con ciò che il server riceve e manda, man mano che arriva.
credits-what-clap = Legge ciò con cui si avvia il server fornito con Glaukopis.
credits-what-getrandom = Fa i token e i codici d'invito del server fornito con Glaukopis.
credits-what-libc = Tiene la lettura di un PDF, in un processo a sé, entro limiti di tempo e di memoria, su Linux e macOS.
credits-what-windows-sys = Tiene la lettura di un PDF, in un processo a sé, entro limiti di tempo e di memoria, e legge lo schermo per ritagliarne una parte, su Windows.
credits-what-pdf-extract = Legge il testo dei file PDF. Incorporato in Glaukopis come pdf-text e modificato, perché dia i nomi dei glifi.
credits-what-literata = Il font dei testi nell'interfaccia, e uno di quelli per le pagine dei documenti.
credits-what-inter = Il font dell'interfaccia, e uno di quelli per le pagine dei documenti.
credits-what-stix = Il font della matematica nell'interfaccia, e uno di quelli per le formule dei documenti.
credits-what-font = Un font per le pagine dei documenti.
credits-what-font-widths = Font per le pagine dei documenti, larghi, lettera per lettera, quanto Times New Roman, Arial e Courier New.
credits-what-font-formulas = Il font delle formule nei documenti.
credits-what-foxit = I font che stanno al posto dei quattordici font standard del PDF, quando si disegnano file PDF e quando si compongono immagini in PDF.
credits-what-colord-profiles = I profili delle macchine da stampa, che dicono come ciascuna stampa.
credits-what-csl-styles = Gli stili di citazione forniti con Glaukopis, e quelli scaricati dal repository.
credits-what-csl-locales = Le parole delle citazioni in ogni lingua: «pagina», «capitolo» e simili.
credits-what-hyphenation-grc = Dove le parole del greco antico si possono dividere alla fine di una riga.
credits-what-hyphenation-ro = Dove le parole del romeno si possono dividere alla fine di una riga.
credits-what-ordboka = Le parole dei dizionari del norvegese bokmål e nynorsk, forniti con Glaukopis.
credits-what-ordbank = Le flessioni delle parole dei dizionari del norvegese, e le parole che Bokmålsordboka e Nynorskordboka tralasciano.
credits-what-spell-norwegian = Le regole dei dizionari del norvegese.
credits-what-spelling-en-us = Il dizionario dell'inglese americano, dal server dei pacchetti linguistici.
credits-what-spelling-en-gb = Il dizionario dell'inglese britannico, dal server dei pacchetti linguistici.
credits-what-spelling-sv = Il dizionario dello svedese, dal server dei pacchetti linguistici.
credits-what-spelling-da = Il dizionario del danese, dal server dei pacchetti linguistici.
credits-what-spelling-de = Il dizionario del tedesco, dal server dei pacchetti linguistici.
credits-what-spelling-fr = Il dizionario del francese, dal server dei pacchetti linguistici.
credits-what-spelling-it = Il dizionario dell'italiano, dal server dei pacchetti linguistici.
credits-what-tessdata = Ciò con cui Tesseract legge ogni lingua, dal server dei pacchetti linguistici.
credits-what-pandoc = Porta dentro file da Word e da altri formati, e fa documenti in Word, OpenDocument, LaTeX, HTML ed EPUB.
credits-what-tesseract = Legge il testo di scansioni e immagini.
credits-what-poppler = Disegna le pagine dei file PDF che non si possono disegnare altrimenti, per leggerne il testo.
credits-what-latex = Fa file PDF dal LaTeX in cui si fa un documento, con LuaLaTeX, XeLaTeX o pdfLaTeX.
credits-what-lucide = Le icone dell'interfaccia.
credits-what-feather = Alcune delle icone di Lucide sono disegnate a partire da quelle di Feather.
credits-name-owl = La civetta di Glaukopis
credits-what-owl = Il marchio e l'icona di Glaukopis: la civetta di Atena, disegnata da Robert Emil Berge da una fotografia di un tetradramma ateniese. Chi usa il disegno nomina lui come autore del disegno, e Classical Numismatic Group, Inc. (http://www.cngcoins.com) come fonte di ciò da cui è tratto.
credits-what-owl-photo = La fotografia da cui è disegnata la civetta: un tetradramma ateniese del 454–404 a.C., di Classical Numismatic Group, Inc. (http://www.cngcoins.com).

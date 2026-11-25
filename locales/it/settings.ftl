# The settings.

settings-title = Impostazioni
settings-error-system = Qualcosa dell'applicazione non si è potuto leggere
settings-error-read = Le impostazioni non si sono potute leggere
settings-error-save = Le impostazioni non si sono potute salvare
settings-error-fonts = I font di questo computer non si sono potuti elencare
settings-error-templates = I tipi di documento non si sono potuti elencare
# A damaged file of settings was renamed and left beside where it was; $path is where it is now.
settings-set-aside = Le impostazioni non si sono potute leggere, e sono messe da parte come { $path }; si usano quelle predefinite
settings-set-aside-person = Le impostazioni non si sono potute leggere, e sono messe da parte come { $path }; si usano quelle predefinite, e questo dispositivo è una persona nuova nella cronologia dei progetti

## Appearance

settings-appearance = Aspetto
settings-theme = Colori
settings-theme-system = Come il sistema
settings-theme-light = Chiari
settings-theme-dark = Scuri
# A theme of pastel colours, warm and soft.
settings-theme-mellow = Morbidi
settings-theme-own = I tuoi
settings-own = I tuoi colori
settings-own-paper = Carta
settings-own-ink = Inchiostro
settings-own-accent = Accento
settings-own-gold = Seconda voce
settings-own-begin = Comincia da
# The contrast of the ink and of the accent on the paper, as WCAG counts it; 4.5 and 3 are what reads well.
settings-own-weak = Difficile da leggere: l'inchiostro sta a { $ink } a 1 sulla carta e l'accento a { $accent } a 1; 4,5 e 3 o più si leggono bene.
settings-text-size = Dimensione del tuo testo nell'editor
settings-editor-font = Font dell'editor
settings-editor-font-default = Come l'interfaccia (Literata)
# How the text of a map shows how deep each element stands: on the screen only.
# How the text editor shows how deep each element stands: on the screen only.
settings-text-depth = Struttura del documento
settings-text-depth-numbers = Numeri
settings-text-depth-dots = Punti
settings-text-depth-indent = Rientri, con linee
# Whether the number a heading will print stands before its name in the text view and the diagram: the outline has it always.
settings-heading-numbers = Numeri dei titoli
settings-heading-numbers-printed = Come il documento li stampa
# Every box of the map numbered from the element in view, whatever the look prints (record 0083).
settings-heading-numbers-tree = Per ogni elemento
settings-heading-numbers-hidden = Nascosti
settings-heading-numbers-text = Nel testo
settings-heading-numbers-diagram = Nel diagramma
settings-interface-size = Dimensione dell'interfaccia
# A line of text in the size chosen, which shows the face of the letters; a
# line of Homer's Greek follows it.
# A sentence with every letter of the language's alphabet (a pangram), set in
# the size and the font chosen; where no good pangram is known, the alphabet.
settings-sample = Ma la volpe, col suo balzo, ha raggiunto il quieto Fido.
# The three levels of the sample of the document structure, the sample sentence under the third.
settings-sample-heading = Titolo
settings-sample-subheading = Sottotitolo
settings-sample-third = Un terzo livello

## New documents

settings-new-documents = Nuovi documenti

## You

settings-you = I tuoi dati
settings-first-name = Nome
settings-last-name = Cognome
settings-organization = Istituzione
settings-position = Titolo/Qualifica
settings-address = Indirizzo
settings-phone = Telefono
settings-email = E-mail
settings-orcid = ORCID
settings-orcid-problem = Un ORCID iD è fatto di quattro gruppi di quattro cifre: 0000-0002-1825-0097.
settings-contact-problem = Questo non sembra un indirizzo.
# Whether one's mark of how far one has read in the chat of a shared project is shown to the others.
settings-chat-read = Mostra agli altri fin dove ho letto nella chat
settings-chat-read-on = Acceso
settings-chat-read-off = Spento

## Programs: Pandoc and Typst

settings-programs = Programmi
settings-pandoc-need = Serve per l'anteprima e per ogni esportazione.
settings-looking = Ricerca…
# "need" is what the program is needed for: settings-pandoc-need.
settings-program-missing = Non trovato. { $need } Installalo con il gestore dei pacchetti del tuo sistema, oppure di' qui sotto dove si trova.
settings-program-old = Più vecchio di quanto serva a Glaukopis: { $least } o più recente.
# The program found is made for a newer macOS than this Mac has, and is not used. $least is a version of macOS: 14.8.
settings-program-needs-newer-system = La versione di { $program } trovata richiede macOS { $least } o più recente.
# The field for the path to a program, and the title of the dialog that chooses it.
settings-program-where = Dove si trova { $program }
settings-program-found-by-itself = Trovato da sé
settings-no-latex = Non è stato trovato nessun LaTeX. Non serve: il sorgente LaTeX si può esportare senza, e il PDF si fa con Typst.
settings-look-again = Cerca di nuovo
settings-error-programs = Non si sono potuti cercare i programmi

## About

settings-about = Informazioni
settings-licence = Software libero sotto la GNU General Public License, versione 3 o successiva. Viene senza garanzia.
settings-data = Dove è conservato tutto
# Whether Glaukopis asks at its start, on Windows and macOS, whether a newer version is out (record 0099).
settings-new-versions = Avvisami quando esce una nuova versione
settings-new-versions-on = Acceso
settings-new-versions-off = Spento
# $version is the newer version, such as 0.2.12.
settings-new-version-out = È uscito Glaukopis { $version }.
# The button that opens the web page of the installers.
settings-download-page = Pagina di download

## Language

settings-language = Lingua
settings-language-interface = L'interfaccia
settings-language-system = Come il sistema ({ $language })
settings-language-texts = Lingua dei nuovi testi
# The words of the language chosen for the interface could not be read; it stays in the one it was in.
settings-language-error-load = Le parole di { $language } non si sono potute caricare

## The log of the runs.

settings-logs = Il registro

## What a line of the preview is: whether a chip at the edge of a page names it.

settings-page-chips-on = Acceso
settings-page-chips-off = Spento

## The settings in plain words, stage 1: the defaults of new projects and documents, and the look chips.

# Whether a new project opens in its diagram or in its text; the choices are the names of the two views.
settings-default-view = Vista predefinita dei nuovi progetti
settings-default-type = Tipo di documento predefinito
settings-default-look = Aspetto predefinito
settings-default-style = Stile di citazione predefinito
# The first choice of each of the three defaults: none, so that a new document is of the plain type, and the type's look and style hold.
settings-default-none = Dal tipo di documento
# Whether a line of the preview, pressed, shows a chip at the edge of the page that says what it is and opens Look at it.
settings-look-chips = Mostra i cartellini dell'aspetto nell'anteprima

## The data folder chosen by the writer (docs/plans/the-data-folder-more-than-one-window-favourites-and-the-copied-space.md).

settings-data-change = Cambia…
settings-data-move = Sposta tutto in «{ $path }»
settings-data-use = Usa ciò che è in «{ $path }»
settings-data-use-note = Ciò che ora è in «{ $path }» resta lì, inutilizzato.
settings-data-not-empty = La cartella non è vuota.
settings-data-restart = Glaukopis si chiude e si riavvia.
settings-data-move-button = Sposta
settings-data-use-button = Usa
settings-data-copying = Copia in corso… { $done } di { $count } file
settings-data-failed = La cartella non si è potuta cambiare

# Snippets: the box that receives what is collected outside the page of Snippets, and what the names of snippets made without one begin with, the same on every device.
settings-snippets = Ritagli
settings-snippets-receives = I ritagli dall'esterno arrivano in
settings-snippets-prefix = I nomi cominciano con
# What the images Glaukopis cuts out of a page or a picture are kept as: PNG or JPEG, and for JPEG how good it is.
settings-snippets-images = Le immagini ritagliate si conservano come
settings-snippets-quality = Qualità

# Firefox: telling Firefox of the helper of the plugin for Firefox (record 0102).
settings-firefox = Firefox
settings-firefox-set-up = Firefox è configurato
settings-firefox-not-set-up = Firefox non è configurato
settings-firefox-other = Firefox è configurato per un'altra installazione di Glaukopis
settings-firefox-set-up-button = Configura
settings-firefox-remove = Rimuovi
settings-firefox-unread = Non si è potuto leggere se Firefox è configurato
settings-firefox-not-set-up-error = Firefox non si è potuto configurare
settings-firefox-not-removed = La configurazione per Firefox non si è potuta rimuovere

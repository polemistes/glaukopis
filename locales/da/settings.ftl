# The settings.

settings-title = Indstillinger
settings-error-system = Noget om programmet kunne ikke læses
settings-error-read = Indstillingerne kunne ikke læses
settings-error-save = Indstillingerne kunne ikke gemmes
settings-error-fonts = Skrifterne på denne computer kunne ikke opregnes
settings-error-templates = Dokumenttyperne kunne ikke opregnes
# A damaged file of settings was renamed and left beside where it was; $path is where it is now.
settings-set-aside = Indstillingerne kunne ikke læses og er lagt til side som { $path }; standardindstillingerne bruges
settings-set-aside-person = Indstillingerne kunne ikke læses og er lagt til side som { $path }; standardindstillingerne bruges, og denne enhed er en ny person i dokumenternes historik

## Appearance

settings-appearance = Udseende
settings-theme = Farver
settings-theme-system = Som systemet
settings-theme-light = Lyst
settings-theme-dark = Mørkt
# A theme of pastel colours, warm and soft.
settings-theme-mellow = Mildt
settings-theme-own = Dine egne
settings-own = Dine egne farver
settings-own-paper = Papir
settings-own-ink = Blæk
settings-own-accent = Accent
settings-own-gold = Anden accent
settings-own-begin = Begynd fra
# The contrast of the ink and of the accent on the paper, as WCAG counts it; 4.5 and 3 are what reads well.
settings-own-weak = Svært at læse: blækket står { $ink } til 1 mod papiret og accenten { $accent } til 1; 4,5 og 3 eller mere læses godt.
settings-text-size = Tekststørrelse i teksteditoren
settings-editor-font = Skrift i teksteditoren
settings-editor-font-default = Som grænsefladen (Literata)
# How the text of a document shows how deep each element stands: on the screen only.
# How the text editor shows how deep each element stands: on the screen only.
settings-text-depth = Dokumentstruktur
settings-text-depth-numbers = Numre
settings-text-depth-dots = Prikker
settings-text-depth-indent = Rykket ind
# Whether the number a heading will print stands before its name in the text view and the diagram: the outline has it always.
settings-heading-numbers = Overskriftsnumre
settings-heading-numbers-printed = Som dokumentet skriver dem ud
# Every box of the diagram numbered from the element in view, whatever the look prints (record 0083).
settings-heading-numbers-tree = For hvert element
settings-heading-numbers-hidden = Skjult
settings-heading-numbers-text = I teksten
settings-heading-numbers-diagram = I diagrammet
settings-interface-size = Grænsefladens størrelse
# A line of text in the size chosen, which shows the face of the letters; a
# line of Homer's Greek follows it.
# A sentence with every letter of the language's alphabet (a pangram), set in
# the size and the font chosen; where no good pangram is known, the alphabet.
settings-sample = Quizdeltagerne spiste jordbær med fløde, mens cirkusklovnen Walther spillede på xylofon.
# The three levels of the sample of the document structure, the sample sentence under the third.
settings-sample-heading = Overskrift
settings-sample-subheading = Underoverskrift
settings-sample-third = Et tredje niveau

## New documents

settings-new-documents = Nye dokumenter

## You

settings-you = Dine oplysninger
settings-first-name = Fornavn
settings-last-name = Efternavn
settings-organization = Organisation
settings-email = E-mail
settings-orcid = ORCID
settings-orcid-problem = Et ORCID iD er fire grupper med fire cifre: 0000-0002-1825-0097.
settings-contact-problem = Det ligner ikke en adresse.
# Whether one's mark of how far one has read in the chat of a shared document is shown to the others.
settings-chat-read = Vis de andre, hvad jeg har læst i chatten
settings-chat-read-on = Til
settings-chat-read-off = Fra

## Programs: Pandoc and Typst

settings-programs = Programmer
settings-pandoc-need = Behøves til kildehenvisninger og formler og til al eksport undtagen PDF.
settings-looking = Leder…
# "need" is what the program is needed for: settings-pandoc-need.
settings-program-missing = Ikke fundet. { $need } Installer det med dit systems pakkehåndtering, eller sig nedenfor, hvor det er.
settings-program-old = Ældre, end Glaukopis behøver: { $least } eller nyere.
# The program found is made for a newer macOS than this Mac has, and is not used. $least is a version of macOS: 14.8.
settings-program-needs-newer-system = { $program }, som blev fundet, kræver macOS { $least } eller nyere.
# The field for the path to a program, and the title of the dialog that chooses it.
settings-program-where = Placering af { $program }
settings-program-found-by-itself = Fundet automatisk
settings-look-again = Se efter igen
settings-error-programs = Der kunne ikke ledes efter programmerne

## About

settings-about = Om
settings-licence = Fri software under GNU General Public License, version 3 eller senere. Den leveres uden garanti.
settings-data = Datamappe
# Whether Glaukopis asks at its start, on Windows and macOS, whether a newer version is out (record 0099).
settings-new-versions = Giv mig besked, når en ny version er ude
settings-new-versions-on = Til
settings-new-versions-off = Fra
# $version is the newer version, such as 0.2.12.
settings-new-version-out = Glaukopis { $version } er ude.
# The button that opens the web page of the installers.
settings-download-page = Downloadside

## Language

settings-language = Sprog
settings-language-interface = Grænsefladen
settings-language-system = Som systemet ({ $language })
settings-language-texts = Sprog for nye tekster
# The words of the language chosen for the interface could not be read; it stays in the one it was in.
settings-language-error-load = Ordene på { $language } kunne ikke indlæses

## The log of the runs.

settings-logs = Loggen

## The settings in plain words, stage 1: the defaults of new documents, and the look chips.

# Whether a new document opens in its diagram or in its text; the choices are the names of the two views.
settings-default-view = Standardvisning for nye dokumenter
settings-default-type = Standarddokumenttype

## The data folder chosen by the writer (docs/plans/the-data-folder-more-than-one-window-favourites-and-the-copied-space.md).

settings-data-change = Ændr…
settings-data-move = Flyt alt til »{ $path }«
settings-data-use = Brug det, der er i »{ $path }«
settings-data-use-note = Det, der er i »{ $path }« nu, bliver liggende der, ubrugt.
settings-data-not-empty = Mappen er ikke tom.
settings-data-restart = Glaukopis lukkes og starter igen.
settings-data-move-button = Flyt
settings-data-use-button = Brug
settings-data-copying = Kopierer… { $done } af { $count } filer
settings-data-failed = Mappen kunne ikke ændres

# The Inbox: what the names of documents made of what comes without a name begin with, what the images cut out are kept as, and Firefox told of the helper of the plugin (record 0102).
settings-inbox = Indbakke
settings-inbox-prefix = Navne begynder med
# What the images Glaukopis cuts out of a page or a picture are kept as: PNG or JPEG, and for JPEG how good it is.
settings-inbox-images = Billedformat
settings-inbox-quality = Kvalitet

settings-firefox-set-up = Firefox er sat op
settings-firefox-not-set-up = Firefox er ikke sat op
settings-firefox-other = Firefox er sat op til en anden installation af Glaukopis
settings-firefox-set-up-button = Sæt op
settings-firefox-remove = Fjern
settings-firefox-unread = Det kunne ikke læses, om Firefox er sat op
settings-firefox-not-set-up-error = Firefox kunne ikke sættes op
settings-firefox-not-removed = Det kunne ikke fjernes, at Firefox er sat op

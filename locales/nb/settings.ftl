# The settings.

settings-title = Innstillinger
settings-error-system = Opplysningene om programmet kunne ikke leses
settings-error-read = Innstillingene kunne ikke leses
settings-error-save = Innstillingene kunne ikke lagres
settings-error-fonts = Skriftene på denne datamaskinen kunne ikke listes opp
settings-error-templates = Dokumenttypene kunne ikke listes opp
# A damaged file of settings was renamed and left beside where it was; $path is where it is now.
settings-set-aside = Innstillingene kunne ikke leses, og er lagt til side som { $path }; standardinnstillingene brukes
settings-set-aside-person = Innstillingene kunne ikke leses, og er lagt til side som { $path }; standardinnstillingene brukes, og denne enheten er en ny person i historikken til dokumentene

## Appearance

settings-appearance = Utseende
settings-theme = Farger
settings-theme-system = Som systemet
settings-theme-light = Lyst
settings-theme-dark = Mørkt
# A theme of pastel colours, warm and soft.
settings-theme-mellow = Mildt
settings-theme-own = Dine egne
settings-own = Dine egne farger
settings-own-paper = Papir
settings-own-ink = Blekk
settings-own-accent = Aksent
settings-own-gold = Andre aksent
settings-own-begin = Begynn fra
# The contrast of the ink and of the accent on the paper, as WCAG counts it; 4.5 and 3 are what reads well.
settings-own-weak = Vanskelig å lese: blekket står { $ink } til 1 mot papiret og aksenten { $accent } til 1; 4,5 og 3 eller mer leses godt.
settings-text-size = Tekststørrelse i redigeringen
settings-editor-font = Skrift i tekstredigeringen
settings-editor-font-default = Som grensesnittet (Literata)
# How the text of a document shows how deep each element stands: on the screen only.
# How the text editor shows how deep each element stands: on the screen only.
settings-text-depth = Dokumentstruktur
settings-text-depth-numbers = Tall
settings-text-depth-dots = Prikker
settings-text-depth-indent = Innrykket
# Whether the number a heading will print stands before its name in the text view and the diagram: the outline has it always.
settings-heading-numbers = Overskriftsnumre
settings-heading-numbers-printed = Slik dokumentet skriver dem ut
# Every box of the diagram numbered from the element in view, whatever the look prints (record 0083).
settings-heading-numbers-tree = Av hvert element
settings-heading-numbers-hidden = Skjult
settings-heading-numbers-text = I teksten
settings-heading-numbers-diagram = I diagrammet
settings-interface-size = Størrelsen på grensesnittet
# A line of text in the size chosen, which shows the face of the letters; a
# line of Homer's Greek follows it.
# A sentence with every letter of the language's alphabet (a pangram), set in
# the size and the font chosen; where no good pangram is known, the alphabet.
settings-sample = Jeg begynte å fortære en sandwich mens jeg kjørte taxi på vei til quiz.
# The three levels of the sample of the document structure, the sample sentence under the third.
settings-sample-heading = Overskrift
settings-sample-subheading = Underoverskrift
settings-sample-third = Et tredje nivå

## New documents

settings-new-documents = Nye dokumenter

## You

settings-you = Opplysninger om deg
settings-first-name = Fornavn
settings-last-name = Etternavn
settings-organization = Organisasjon
settings-email = E-post
settings-orcid = ORCID
settings-orcid-problem = En ORCID iD er fire grupper med fire sifre: 0000-0002-1825-0097.
settings-contact-problem = Det ser ikke ut som en e-postadresse.
# Whether one's mark of how far one has read in the chat of a shared document is shown to the others.
settings-chat-read = Vis de andre hva jeg har lest i samtalen
settings-chat-read-on = På
settings-chat-read-off = Av

## Programs: Pandoc and Typst

settings-programs = Programmer
settings-pandoc-need = Trengs for kildehenvisninger og formler, og for all eksport unntatt PDF.
settings-looking = Leter …
# "need" is what the program is needed for: settings-pandoc-need.
settings-program-missing = Ikke funnet. { $need } Installer det med pakkebehandleren på systemet ditt, eller skriv nedenfor hvor det er.
settings-program-old = Eldre enn Glaukopis trenger: { $least } eller nyere.
# The program found is made for a newer macOS than this Mac has, and is not used. $least is a version of macOS: 14.8.
settings-program-needs-newer-system = { $program } som ble funnet, krever macOS { $least } eller nyere.
# The field for the path to a program, and the title of the dialog that chooses it.
settings-program-where = Plassering av { $program }
settings-program-found-by-itself = Funnet automatisk
settings-look-again = Let igjen
settings-error-programs = Kunne ikke lete etter programmene

## About

settings-about = Om programmet
settings-licence = Fri programvare under GNU General Public License, versjon 3 eller senere. Det gis ingen garanti.
settings-data = Datamappe
# Whether Glaukopis asks at its start, on Windows and macOS, whether a newer version is out (record 0099).
settings-new-versions = Si fra når en ny versjon er ute
settings-new-versions-on = På
settings-new-versions-off = Av
# $version is the newer version, such as 0.2.12.
settings-new-version-out = Glaukopis { $version } er ute.
# The button that opens the web page of the installers.
settings-download-page = Nedlastingssiden

## Language

settings-language = Språk
settings-language-interface = Grensesnittet
settings-language-system = Som systemet ({ $language })
settings-language-texts = Språk for nye tekster
# The words of the language chosen for the interface could not be read; it stays in the one it was in.
settings-language-error-load = Ordene på { $language } kunne ikke lastes inn

## The log of the runs.

settings-logs = Loggen

## The settings in plain words, stage 1: the defaults of new documents, and the look chips.

# Whether a new document opens in its diagram or in its text; the choices are the names of the two views.
settings-default-view = Standardvisning for nye dokumenter
settings-default-type = Standard dokumenttype

## The data folder chosen by the writer (docs/plans/the-data-folder-more-than-one-window-favourites-and-the-copied-space.md).

settings-data-change = Endre …
settings-data-move = Flytt alt til «{ $path }»
settings-data-use = Bruk det som er i «{ $path }»
settings-data-use-note = Det som er i «{ $path }» nå, blir liggende der, ubrukt.
settings-data-not-empty = Mappen er ikke tom.
settings-data-restart = Glaukopis lukkes og starter på nytt.
settings-data-move-button = Flytt
settings-data-use-button = Bruk
settings-data-copying = Kopierer … { $done } av { $count } filer
settings-data-failed = Mappen kunne ikke endres

# The Inbox: what the names of documents made of what comes without a name begin with, what the images cut out are kept as, and Firefox told of the helper of the plugin (record 0102).
settings-inbox = Innboks
settings-inbox-prefix = Navn begynner med
# What the images Glaukopis cuts out of a page or a picture are kept as: PNG or JPEG, and for JPEG how good it is.
settings-inbox-images = Bildeformat
settings-inbox-quality = Kvalitet

settings-firefox-set-up = Firefox er satt opp
settings-firefox-not-set-up = Firefox er ikke satt opp
settings-firefox-other = Firefox er satt opp for en annen installasjon av Glaukopis
settings-firefox-set-up-button = Sett opp
settings-firefox-remove = Fjern
settings-firefox-unread = Det gikk ikke å finne ut om Firefox er satt opp
settings-firefox-not-set-up-error = Firefox kunne ikke settes opp
settings-firefox-not-removed = Oppsettet for Firefox kunne ikke fjernes

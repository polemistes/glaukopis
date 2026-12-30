# The settings.

settings-title = Instellingen
settings-error-system = Iets over het programma kon niet worden gelezen
settings-error-read = De instellingen konden niet worden gelezen
settings-error-save = De instellingen konden niet worden opgeslagen
settings-error-fonts = De lettertypen van deze computer konden niet worden opgesomd
settings-error-templates = De documenttypen konden niet worden opgesomd
# A damaged file of settings was renamed and left beside where it was; $path is where it is now.
settings-set-aside = De instellingen konden niet worden gelezen, en zijn apart gezet als { $path }; de standaardwaarden worden gebruikt
settings-set-aside-person = De instellingen konden niet worden gelezen, en zijn apart gezet als { $path }; de standaardwaarden worden gebruikt, en dit apparaat is een nieuwe persoon in de geschiedenis van documenten

## Appearance

settings-appearance = Uiterlijk
settings-theme = Kleuren
settings-theme-system = Zoals het systeem
settings-theme-light = Licht
settings-theme-dark = Donker
# A theme of pastel colours, warm and soft.
settings-theme-mellow = Zacht
settings-theme-own = Eigen
settings-own = Je eigen kleuren
settings-own-paper = Papier
settings-own-ink = Inkt
settings-own-accent = Accent
settings-own-gold = Tweede accent
settings-own-begin = Beginnen vanuit
# The contrast of the ink and of the accent on the paper, as WCAG counts it; 4.5 and 3 are what reads well.
settings-own-weak = Slecht leesbaar: de inkt staat op { $ink } tegen 1 op het papier en het accent op { $accent } tegen 1; 4,5 en 3 of meer lezen goed.
settings-text-size = Tekstgrootte van de editor
settings-editor-font = Lettertype van de editor
settings-editor-font-default = Zoals de interface (Literata)
# How the text of a document shows how deep each element stands: on the screen only.
# How the text editor shows how deep each element stands: on the screen only.
settings-text-depth = Documentstructuur
settings-text-depth-numbers = Nummers
settings-text-depth-dots = Punten
settings-text-depth-indent = Ingesprongen
# Whether the number a heading will print stands before its name in the text view and the diagram: the outline has it always.
settings-heading-numbers = Kopnummers
settings-heading-numbers-printed = Zoals het document ze afdrukt
# Every box of the diagram numbered from the element in view, whatever the look prints (record 0083).
settings-heading-numbers-tree = Van elk element
settings-heading-numbers-hidden = Verborgen
settings-heading-numbers-text = In de tekstweergave
settings-heading-numbers-diagram = In het diagram
settings-interface-size = Grootte van de interface
# A line of text in the size chosen, which shows the face of the letters; a
# line of Homer's Greek follows it.
# A sentence with every letter of the language's alphabet (a pangram), set in
# the size and the font chosen; where no good pangram is known, the alphabet.
settings-sample = Pa's wijze lynx bezag vroom het fikse aquaduct.
# The three levels of the sample of the document structure, the sample sentence under the third.
settings-sample-heading = Kop
settings-sample-subheading = Tussenkop
settings-sample-third = Een derde niveau

## New documents

settings-new-documents = Nieuwe documenten

## You

settings-you = Je gegevens
settings-first-name = Voornaam
settings-last-name = Achternaam
settings-organization = Organisatie
settings-email = E-mail
settings-orcid = ORCID
settings-orcid-problem = Een ORCID iD bestaat uit vier groepen van vier cijfers: 0000-0002-1825-0097.
settings-contact-problem = Dat ziet er niet uit als een adres.
# Whether one's mark of how far one has read in the chat of a shared document is shown to the others.
settings-chat-read = De anderen tonen wat ik in de chat heb gelezen
settings-chat-read-on = Aan
settings-chat-read-off = Uit

## Programs: Pandoc and Typst

settings-programs = Programma's
settings-pandoc-need = Nodig voor verwijzingen en formules, en voor elke export behalve de PDF.
settings-looking = Zoeken…
# "need" is what the program is needed for: settings-pandoc-need.
settings-program-missing = Niet gevonden. { $need } Installeer het met de pakketbeheerder van je systeem, of zeg hieronder waar het staat.
settings-program-old = Ouder dan Glaukopis nodig heeft: { $least } of nieuwer.
# The program found is made for a newer macOS than this Mac has, and is not used. $least is a version of macOS: 14.8.
settings-program-needs-newer-system = De gevonden { $program } heeft macOS { $least } of nieuwer nodig.
# The field for the path to a program, and the title of the dialog that chooses it.
settings-program-where = Locatie van { $program }
settings-program-found-by-itself = Automatisch gevonden
settings-look-again = Opnieuw zoeken
settings-error-programs = Er kon niet naar de programma's worden gezocht

## About

settings-about = Over
settings-licence = Vrije software onder de GNU General Public License, versie 3 of later. Ze komt zonder garantie.
settings-data = Gegevensmap
# Whether Glaukopis asks at its start, on Windows and macOS, whether a newer version is out (record 0099).
settings-new-versions = Melden wanneer er een nieuwe versie is
settings-new-versions-on = Aan
settings-new-versions-off = Uit
# $version is the newer version, such as 0.2.12.
settings-new-version-out = Glaukopis { $version } is uit.
# The button that opens the web page of the installers.
settings-download-page = Downloadpagina

## Language

settings-language = Taal
settings-language-interface = De interface
settings-language-system = Zoals het systeem ({ $language })
settings-language-texts = Taal van nieuwe teksten
# The words of the language chosen for the interface could not be read; it stays in the one it was in.
settings-language-error-load = De woorden van het { $language } konden niet worden geladen

## The log of the runs.

settings-logs = Het logboek

## The settings in plain words, stage 1: the defaults of new documents, and the look chips.

# Whether a new document opens in its diagram or in its text; the choices are the names of the two views.
settings-default-view = Standaardweergave van nieuwe documenten
settings-default-type = Standaarddocumenttype

## The data folder chosen by the writer (docs/plans/the-data-folder-more-than-one-window-favourites-and-the-copied-space.md).

settings-data-change = Wijzigen…
settings-data-move = Alles verplaatsen naar ‘{ $path }’
settings-data-use = Gebruiken wat er in ‘{ $path }’ staat
settings-data-use-note = Wat er nu in ‘{ $path }’ staat, blijft daar ongebruikt.
settings-data-not-empty = De map is niet leeg.
settings-data-restart = Glaukopis sluit en start opnieuw.
settings-data-move-button = Verplaatsen
settings-data-use-button = Gebruiken
settings-data-copying = Er wordt gekopieerd… { $done } van { $count } bestanden
settings-data-failed = De map kon niet worden gewijzigd

# The Inbox: what the names of documents made of what comes without a name begin with, what the images cut out are kept as, and Firefox told of the helper of the plugin (record 0102).
settings-inbox = Inbox
settings-inbox-prefix = Namen beginnen met
# What the images Glaukopis cuts out of a page or a picture are kept as: PNG or JPEG, and for JPEG how good it is.
settings-inbox-images = Afbeeldingstype
settings-inbox-quality = Kwaliteit

settings-firefox-set-up = Firefox is ingesteld
settings-firefox-not-set-up = Firefox is niet ingesteld
settings-firefox-other = Firefox is ingesteld voor een andere installatie van Glaukopis
settings-firefox-set-up-button = Instellen
settings-firefox-remove = Verwijderen
settings-firefox-unread = Of Firefox is ingesteld, kon niet worden gelezen
settings-firefox-not-set-up-error = Firefox kon niet worden ingesteld
settings-firefox-not-removed = De instelling voor Firefox kon niet worden verwijderd

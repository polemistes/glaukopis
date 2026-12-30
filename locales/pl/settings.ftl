# The settings.

settings-title = Ustawienia
settings-error-system = Nie udało się odczytać czegoś o programie
settings-error-read = Nie udało się odczytać ustawień
settings-error-save = Nie udało się zapisać ustawień
settings-error-fonts = Nie udało się wyliczyć czcionek tego komputera
settings-error-templates = Nie udało się wyliczyć typów dokumentu
# A damaged file of settings was renamed and left beside where it was; $path is where it is now.
settings-set-aside = Nie udało się odczytać ustawień; odłożono je na bok jako { $path }, a używane są domyślne
settings-set-aside-person = Nie udało się odczytać ustawień; odłożono je na bok jako { $path }, używane są domyślne, a to urządzenie jest nową osobą w historii dokumentów

## Appearance

settings-appearance = Wygląd
settings-theme = Kolory
settings-theme-system = Jak system
settings-theme-light = Jasne
settings-theme-dark = Ciemne
# A theme of pastel colours, warm and soft.
settings-theme-mellow = Łagodne
settings-theme-own = Własne
settings-own = Własne kolory
settings-own-paper = Papier
settings-own-ink = Atrament
settings-own-accent = Akcent
settings-own-gold = Drugi akcent
settings-own-begin = Zacznij od
# The contrast of the ink and of the accent on the paper, as WCAG counts it; 4.5 and 3 are what reads well.
settings-own-weak = Trudne do czytania: atrament ma na papierze kontrast { $ink } do 1, a akcent { $accent } do 1; dobrze czyta się od 4,5 i 3.
settings-text-size = Rozmiar tekstu w edytorze
settings-editor-font = Czcionka edytora
settings-editor-font-default = Jak w interfejsie (Literata)
# How the text of a document shows how deep each element stands: on the screen only.
# How the text editor shows how deep each element stands: on the screen only.
settings-text-depth = Struktura dokumentu
settings-text-depth-numbers = Numery
settings-text-depth-dots = Kropki
settings-text-depth-indent = Wcięcia
# Whether the number a heading will print stands before its name in the text view and the diagram: the outline has it always.
settings-heading-numbers = Numery nagłówków
settings-heading-numbers-printed = Jak drukuje je dokument
# Every box of the diagram numbered from the element in view, whatever the look prints (record 0083).
settings-heading-numbers-tree = Każdego elementu
settings-heading-numbers-hidden = Ukryte
settings-heading-numbers-text = W widoku tekstu
settings-heading-numbers-diagram = W diagramie
settings-interface-size = Rozmiar interfejsu
# A line of text in the size chosen, which shows the face of the letters; a
# line of Homer's Greek follows it.
# A sentence with every letter of the language's alphabet (a pangram), set in
# the size and the font chosen; where no good pangram is known, the alphabet.
settings-sample = Pchnąć w tę łódź jeża lub ośm skrzyń fig.
# The three levels of the sample of the document structure, the sample sentence under the third.
settings-sample-heading = Nagłówek
settings-sample-subheading = Podnagłówek
settings-sample-third = Trzeci poziom

## New documents

settings-new-documents = Nowe dokumenty

## You

settings-you = Twoje dane
settings-first-name = Imię
settings-last-name = Nazwisko
settings-organization = Organizacja
settings-email = E-mail
settings-orcid = ORCID
settings-orcid-problem = Identyfikator ORCID to cztery grupy po cztery cyfry: 0000-0002-1825-0097.
settings-contact-problem = To nie wygląda na adres.
# Whether one's mark of how far one has read in the chat of a shared document is shown to the others.
settings-chat-read = Pokazuj innym, co już przeczytano z czatu
settings-chat-read-on = Wł.
settings-chat-read-off = Wył.

## Programs: Pandoc and Typst

settings-programs = Programy
settings-pandoc-need = Potrzebny do cytowań i wzorów oraz do każdego eksportu oprócz PDF.
settings-looking = Szukanie…
# "need" is what the program is needed for: settings-pandoc-need.
settings-program-missing = Nie znaleziono. { $need } Zainstaluj go menedżerem pakietów swojego systemu albo podaj poniżej, gdzie jest.
settings-program-old = Starszy, niż potrzebuje Glaukopis: { $least } lub nowszy.
# The program found is made for a newer macOS than this Mac has, and is not used. $least is a version of macOS: 14.8.
settings-program-needs-newer-system = Znaleziony { $program } wymaga systemu macOS { $least } lub nowszego.
# The field for the path to a program, and the title of the dialog that chooses it.
settings-program-where = Położenie: { $program }
settings-program-found-by-itself = Znaleziony automatycznie
settings-look-again = Poszukaj znowu
settings-error-programs = Nie udało się poszukać programów

## About

settings-about = O programie
settings-licence = Wolne oprogramowanie na licencji GNU General Public License, w wersji 3 lub późniejszej. Bez gwarancji.
settings-data = Folder danych
# Whether Glaukopis asks at its start, on Windows and macOS, whether a newer version is out (record 0099).
settings-new-versions = Powiadamiaj o nowej wersji
settings-new-versions-on = Wł.
settings-new-versions-off = Wył.
# $version is the newer version, such as 0.2.12.
settings-new-version-out = Jest już Glaukopis { $version }.
# The button that opens the web page of the installers.
settings-download-page = Strona pobierania

## Language

settings-language = Język
settings-language-interface = Interfejs
settings-language-system = Jak system ({ $language })
settings-language-texts = Język nowych tekstów
# The words of the language chosen for the interface could not be read; it stays in the one it was in.
settings-language-error-load = Nie udało się wczytać słów języka: { $language }

## The log of the runs.

settings-logs = Dziennik

## The settings in plain words, stage 1: the defaults of new documents, and the look chips.

# Whether a new document opens in its diagram or in its text; the choices are the names of the two views.
settings-default-view = Domyślny widok nowych dokumentów
settings-default-type = Domyślny typ dokumentu

## The data folder chosen by the writer (docs/plans/the-data-folder-more-than-one-window-favourites-and-the-copied-space.md).

settings-data-change = Zmień…
settings-data-move = Przenieś wszystko do „{ $path }”
settings-data-use = Użyj tego, co jest w „{ $path }”
settings-data-use-note = To, co jest teraz w „{ $path }”, zostaje tam, nieużywane.
settings-data-not-empty = Folder nie jest pusty.
settings-data-restart = Glaukopis zamknie się i uruchomi ponownie.
settings-data-move-button = Przenieś
settings-data-use-button = Użyj
settings-data-copying = Kopiowanie… { $done } z { $count } plików
settings-data-failed = Nie udało się zmienić folderu

# The Inbox: what the names of documents made of what comes without a name begin with, what the images cut out are kept as, and Firefox told of the helper of the plugin (record 0102).
settings-inbox = Skrzynka
settings-inbox-prefix = Początek nazw
# What the images Glaukopis cuts out of a page or a picture are kept as: PNG or JPEG, and for JPEG how good it is.
settings-inbox-images = Format obrazów
settings-inbox-quality = Jakość

settings-firefox-set-up = Firefox jest skonfigurowany
settings-firefox-not-set-up = Firefox nie jest skonfigurowany
settings-firefox-other = Firefox jest skonfigurowany dla innej instalacji Glaukopis
settings-firefox-set-up-button = Skonfiguruj
settings-firefox-remove = Usuń
settings-firefox-unread = Nie udało się odczytać, czy Firefox jest skonfigurowany
settings-firefox-not-set-up-error = Nie udało się skonfigurować Firefoksa
settings-firefox-not-removed = Nie udało się usunąć konfiguracji Firefoksa

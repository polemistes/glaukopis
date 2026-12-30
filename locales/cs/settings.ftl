# The settings.

settings-title = Nastavení
settings-error-system = Něco o aplikaci nelze přečíst
settings-error-read = Nastavení nelze přečíst
settings-error-save = Nastavení nelze uložit
settings-error-fonts = Seznam písem v tomto počítači nelze načíst
settings-error-templates = Seznam typů dokumentů nelze načíst
# A damaged file of settings was renamed and left beside where it was; $path is where it is now.
settings-set-aside = Nastavení nelze přečíst a bylo odloženo jako { $path }; použije se výchozí
settings-set-aside-person = Nastavení nelze přečíst a bylo odloženo jako { $path }; použije se výchozí a v historii dokumentů je toto zařízení novou osobou

## Appearance

settings-appearance = Vzhled
settings-theme = Barvy
settings-theme-system = Podle systému
settings-theme-light = Světlé
settings-theme-dark = Tmavé
# A theme of pastel colours, warm and soft.
settings-theme-mellow = Jemné
settings-theme-own = Vlastní
settings-own = Vaše vlastní barvy
settings-own-paper = Papír
settings-own-ink = Inkoust
settings-own-accent = Akcent
settings-own-gold = Druhý akcent
settings-own-begin = Začít od
# The contrast of the ink and of the accent on the paper, as WCAG counts it; 4.5 and 3 are what reads well.
settings-own-weak = Špatně čitelné: inkoust má na papíře kontrast { $ink } : 1 a akcent { $accent } : 1; dobře se čte 4,5 a 3 a více.
settings-text-size = Velikost textu v editoru
settings-editor-font = Písmo editoru
settings-editor-font-default = Jako rozhraní (Literata)
# How the text of a document shows how deep each element stands: on the screen only.
# How the text editor shows how deep each element stands: on the screen only.
settings-text-depth = Struktura dokumentu
settings-text-depth-numbers = Čísla
settings-text-depth-dots = Tečky
settings-text-depth-indent = Odsazení
# Whether the number a heading will print stands before its name in the text view and the diagram: the outline has it always.
settings-heading-numbers = Čísla nadpisů
settings-heading-numbers-printed = Jak je dokument tiskne
# Every box of the diagram numbered from the element in view, whatever the look prints (record 0083).
settings-heading-numbers-tree = U každého prvku
settings-heading-numbers-hidden = Skrytá
settings-heading-numbers-text = V textovém zobrazení
settings-heading-numbers-diagram = V diagramu
settings-interface-size = Velikost rozhraní
# A line of text in the size chosen, which shows the face of the letters; a
# line of Homer's Greek follows it.
# A sentence with every letter of the language's alphabet (a pangram), set in
# the size and the font chosen; where no good pangram is known, the alphabet.
settings-sample = Příliš žluťoučký kůň úpěl ďábelské ódy.
# The three levels of the sample of the document structure, the sample sentence under the third.
settings-sample-heading = Nadpis
settings-sample-subheading = Podnadpis
settings-sample-third = Třetí úroveň

## New documents

settings-new-documents = Nové dokumenty

## You

settings-you = Vaše údaje
settings-first-name = Jméno
settings-last-name = Příjmení
settings-organization = Organizace
settings-email = E-mail
settings-orcid = ORCID
settings-orcid-problem = ORCID iD jsou čtyři skupiny po čtyřech číslicích: 0000-0002-1825-0097.
settings-contact-problem = To nevypadá jako adresa.
# Whether one's mark of how far one has read in the chat of a shared document is shown to the others.
settings-chat-read = Ukazovat ostatním, co už jsem v chatu přečetl(a)
settings-chat-read-on = Zapnuto
settings-chat-read-off = Vypnuto

## Programs: Pandoc and Typst

settings-programs = Programy
settings-pandoc-need = Je potřeba pro citace a vzorce a pro každý export kromě PDF.
settings-looking = Hledá se…
# "need" is what the program is needed for: settings-pandoc-need.
settings-program-missing = Nenalezen. { $need } Nainstalujte ho správcem balíčků svého systému, nebo níže uveďte, kde je.
settings-program-old = Starší, než Glaukopis potřebuje: { $least } nebo novější.
# The program found is made for a newer macOS than this Mac has, and is not used. $least is a version of macOS: 14.8.
settings-program-needs-newer-system = Nalezený { $program } potřebuje macOS { $least } nebo novější.
# The field for the path to a program, and the title of the dialog that chooses it.
settings-program-where = { $program }: umístění
settings-program-found-by-itself = Nalezen automaticky
settings-look-again = Hledat znovu
settings-error-programs = Programy nelze hledat

## About

settings-about = O aplikaci
settings-licence = Svobodný software pod licencí GNU General Public License, verze 3 nebo pozdější. Je bez záruky.
settings-data = Datová složka
# Whether Glaukopis asks at its start, on Windows and macOS, whether a newer version is out (record 0099).
settings-new-versions = Oznámit, když vyjde nová verze
settings-new-versions-on = Zapnuto
settings-new-versions-off = Vypnuto
# $version is the newer version, such as 0.2.12.
settings-new-version-out = Vyšla Glaukopis { $version }.
# The button that opens the web page of the installers.
settings-download-page = Stránka ke stažení

## Language

settings-language = Jazyk
settings-language-interface = Rozhraní
settings-language-system = Podle systému ({ $language })
settings-language-texts = Jazyk nových textů
# The words of the language chosen for the interface could not be read; it stays in the one it was in.
settings-language-error-load = Řetězce pro jazyk { $language } nelze načíst

## The log of the runs.

settings-logs = Protokol

## The settings in plain words, stage 1: the defaults of new documents, and the look chips.

# Whether a new document opens in its diagram or in its text; the choices are the names of the two views.
settings-default-view = Výchozí zobrazení nových dokumentů
settings-default-type = Výchozí typ dokumentu

## The data folder chosen by the writer (docs/plans/the-data-folder-more-than-one-window-favourites-and-the-copied-space.md).

settings-data-change = Změnit…
settings-data-move = Přesunout vše do „{ $path }“
settings-data-use = Použít, co je v „{ $path }“
settings-data-use-note = Co je teď v „{ $path }“, tam zůstane, ale nebude se používat.
settings-data-not-empty = Složka není prázdná.
settings-data-restart = Glaukopis se zavře a znovu spustí.
settings-data-move-button = Přesunout
settings-data-use-button = Použít
settings-data-copying = Kopírování… { $done } z { $count } souborů
settings-data-failed = Složku nelze změnit

# The Inbox: what the names of documents made of what comes without a name begin with, what the images cut out are kept as, and Firefox told of the helper of the plugin (record 0102).
settings-inbox = Příchozí
settings-inbox-prefix = Začátek názvů
# What the images Glaukopis cuts out of a page or a picture are kept as: PNG or JPEG, and for JPEG how good it is.
settings-inbox-images = Formát obrázků
settings-inbox-quality = Kvalita

settings-firefox-set-up = Firefox je nastaven
settings-firefox-not-set-up = Firefox není nastaven
settings-firefox-other = Firefox je nastaven pro jinou instalaci Glaukopis
settings-firefox-set-up-button = Nastavit
settings-firefox-remove = Odebrat
settings-firefox-unread = Nelze zjistit, zda je Firefox nastaven
settings-firefox-not-set-up-error = Firefox nelze nastavit
settings-firefox-not-removed = Nastavení pro Firefox nelze odebrat

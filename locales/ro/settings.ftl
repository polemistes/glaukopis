# The settings.

settings-title = Setări
settings-error-system = Ceva despre aplicație nu s-a putut citi
settings-error-read = Setările nu s-au putut citi
settings-error-save = Setările nu s-au putut salva
settings-error-fonts = Lista fonturilor de pe acest calculator nu s-a putut face
settings-error-templates = Lista tipurilor de document nu s-a putut face
# A damaged file of settings was renamed and left beside where it was; $path is where it is now.
settings-set-aside = Setările nu s-au putut citi și sunt puse deoparte ca { $path }; se folosesc cele implicite
settings-set-aside-person = Setările nu s-au putut citi și sunt puse deoparte ca { $path }; se folosesc cele implicite, iar acest dispozitiv este o persoană nouă în istoricul documentelor

## Appearance

settings-appearance = Înfățișare
settings-theme = Culori
settings-theme-system = Ca sistemul
settings-theme-light = Deschise
settings-theme-dark = Închise
# A theme of pastel colours, warm and soft.
settings-theme-mellow = Blânde
settings-theme-own = Ale dumneavoastră
settings-own = Culorile dumneavoastră
settings-own-paper = Hârtie
settings-own-ink = Cerneală
settings-own-accent = Accent
settings-own-gold = Al doilea accent
settings-own-begin = Începe de la
# The contrast of the ink and of the accent on the paper, as WCAG counts it; 4.5 and 3 are what reads well.
settings-own-weak = Greu de citit: cerneala stă la { $ink } la 1 pe hârtie, iar accentul la { $accent } la 1; 4,5 și 3 sau mai mult se citesc bine.
settings-text-size = Mărimea textului în editor
settings-editor-font = Fontul editorului
settings-editor-font-default = Ca interfața (Literata)
# How the text of a document shows how deep each element stands: on the screen only.
# How the text editor shows how deep each element stands: on the screen only.
settings-text-depth = Structura documentului
settings-text-depth-numbers = Numere
settings-text-depth-dots = Puncte
settings-text-depth-indent = Retras
# Whether the number a heading will print stands before its name in the text view and the diagram: the outline has it always.
settings-heading-numbers = Numerele titlurilor
settings-heading-numbers-printed = Cum le tipărește documentul
# Every box of the diagram numbered from the element in view, whatever the look prints (record 0083).
settings-heading-numbers-tree = Ale fiecărui element
settings-heading-numbers-hidden = Ascunse
settings-heading-numbers-text = În vederea Text
settings-heading-numbers-diagram = În diagramă
settings-interface-size = Mărimea interfeței
# A line of text in the size chosen, which shows the face of the letters; a
# line of Homer's Greek follows it.
# A sentence with every letter of the language's alphabet (a pangram), set in
# the size and the font chosen; where no good pangram is known, the alphabet.
settings-sample = Muzicologă în bej vând whisky și tequila, preț fix.
# The three levels of the sample of the document structure, the sample sentence under the third.
settings-sample-heading = Titlu
settings-sample-subheading = Subtitlu
settings-sample-third = Al treilea nivel

## New documents

settings-new-documents = Documente noi

## You

settings-you = Datele dumneavoastră
settings-first-name = Prenume
settings-last-name = Nume de familie
settings-organization = Organizație
settings-email = E-mail
settings-orcid = ORCID
settings-orcid-problem = Un iD ORCID are patru grupuri de câte patru cifre: 0000-0002-1825-0097.
settings-contact-problem = Aceasta nu arată a adresă.
# Whether one's mark of how far one has read in the chat of a shared document is shown to the others.
settings-chat-read = Arată celorlalți ce am citit în discuție
settings-chat-read-on = Pornit
settings-chat-read-off = Oprit

## Programs: Pandoc and Typst

settings-programs = Programe
settings-pandoc-need = Este nevoie de el pentru citări și formule și pentru fiecare export în afară de PDF.
settings-looking = Se caută…
# "need" is what the program is needed for: settings-pandoc-need.
settings-program-missing = Nu s-a găsit. { $need } Instalați-l cu gestionarul de pachete al sistemului, sau spuneți mai jos unde este.
settings-program-old = Mai vechi decât are nevoie Glaukopis: { $least } sau mai nou.
# The program found is made for a newer macOS than this Mac has, and is not used. $least is a version of macOS: 14.8.
settings-program-needs-newer-system = Programul { $program } găsit are nevoie de macOS { $least } sau mai nou.
# The field for the path to a program, and the title of the dialog that chooses it.
settings-program-where = Locul lui { $program }
settings-program-found-by-itself = Găsit automat
settings-look-again = Caută din nou
settings-error-programs = Programele nu au putut fi căutate

## About

settings-about = Despre
settings-licence = Program liber sub Licența Publică Generală GNU, versiunea 3 sau mai nouă. Vine fără garanție.
settings-data = Dosarul de date
# Whether Glaukopis asks at its start, on Windows and macOS, whether a newer version is out (record 0099).
settings-new-versions = Spune-mi când apare o versiune nouă
settings-new-versions-on = Pornit
settings-new-versions-off = Oprit
# $version is the newer version, such as 0.2.12.
settings-new-version-out = A apărut Glaukopis { $version }.
# The button that opens the web page of the installers.
settings-download-page = Pagina de descărcare

## Language

settings-language = Limbă
settings-language-interface = Interfața
settings-language-system = Ca sistemul ({ $language })
settings-language-texts = Limba textelor noi
# The words of the language chosen for the interface could not be read; it stays in the one it was in.
settings-language-error-load = Cuvintele în { $language } nu s-au putut încărca

## The log of the runs.

settings-logs = Jurnalul

## The settings in plain words, stage 1: the defaults of new documents, and the look chips.

# Whether a new document opens in its diagram or in its text; the choices are the names of the two views.
settings-default-view = Vederea implicită pentru documente noi
settings-default-type = Tipul de document implicit

## The data folder chosen by the writer (docs/plans/the-data-folder-more-than-one-window-favourites-and-the-copied-space.md).

settings-data-change = Schimbă…
settings-data-move = Mută totul în „{ $path }”
settings-data-use = Folosește ce este în „{ $path }”
settings-data-use-note = Ce este acum în „{ $path }” rămâne acolo, nefolosit.
settings-data-not-empty = Dosarul nu este gol.
settings-data-restart = Glaukopis se închide și pornește din nou.
settings-data-move-button = Mută
settings-data-use-button = Folosește
settings-data-copying = Se copiază… { $done } din { $count ->
    [one] { $count } fișier
    [few] { $count } fișiere
   *[other] { $count } de fișiere
}
settings-data-failed = Dosarul nu s-a putut schimba

# The Inbox: what the names of documents made of what comes without a name begin with, what the images cut out are kept as, and Firefox told of the helper of the plugin (record 0102).
settings-inbox = Primite
settings-inbox-prefix = Numele încep cu
# What the images Glaukopis cuts out of a page or a picture are kept as: PNG or JPEG, and for JPEG how good it is.
settings-inbox-images = Formatul imaginilor
settings-inbox-quality = Calitate

settings-firefox-set-up = Firefox este pregătit
settings-firefox-not-set-up = Firefox nu este pregătit
settings-firefox-other = Firefox este pregătit pentru altă instalare a lui Glaukopis
settings-firefox-set-up-button = Pregătește
settings-firefox-remove = Scoate
settings-firefox-unread = Nu s-a putut citi dacă Firefox este pregătit
settings-firefox-not-set-up-error = Firefox nu s-a putut pregăti
settings-firefox-not-removed = Pregătirea pentru Firefox nu s-a putut scoate

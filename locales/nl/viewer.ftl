# A file of the library shown in a side of the window: its pages, its bar, and what can go wrong.

viewer-file = Bestand
# The page in view, of how many: "Page 3 of 271".
viewer-page-of = Pagina { $page } van { $count }
# The number the page has in print, where it differs from its count: shown after the count, small.
viewer-printed = ({ $label })
viewer-go-to-page = Naar pagina gaan
viewer-fit-width = Aan de breedte aanpassen
viewer-zoom-percent = { $percent }%
viewer-not-drawn = Deze pagina kon niet worden getekend: { $why }
viewer-not-found = Het bestand staat niet meer tussen je bestanden.
viewer-locked = Het bestand vraagt om een wachtwoord, en kan niet worden getoond.
viewer-not-shown = Dit type bestand kan hier niet worden getoond: open het in een ander programma.
viewer-loading = Het bestand wordt geopend…
# The zoom of an image, fitted: all of it seen, however small that makes it.
viewer-fit-image = Aan het venster aanpassen
# The field in which a zoom is written, in percent.
viewer-zoom-field = Zoom, in procenten
viewer-zoom-choose = Een zoom kiezen
viewer-files-menu = Bestanden
viewer-files-search = Een bestand zoeken
viewer-tree-empty = Hier staat nog niets

# A simple image editor (docs/plans/a-simple-image-editor.md): the button in the bar, the row under it, and what it says.
viewer-edit = Bewerken
viewer-edit-turn-left = Linksom draaien
viewer-edit-turn-right = Rechtsom draaien
viewer-edit-flip-sideways = Horizontaal spiegelen
viewer-edit-flip-over = Verticaal spiegelen
viewer-edit-crop = Bijsnijden
viewer-edit-brightness = Helderheid
viewer-edit-contrast = Contrast
viewer-edit-saturation = Verzadiging
# How much of a colour the image has, 100 being as it is.
viewer-edit-percent = { $percent }%
# Puts one slider back at 100 %.
viewer-edit-as-it-was = Terugzetten
viewer-edit-start-again = Opnieuw beginnen
viewer-edit-keep = Als nieuw bestand bewaren
# Where the image edited is the picture of an element, which the edited image takes the place of.
viewer-edit-keep-in-place = Bewaren
# The size the crop cuts to, of the size of the whole: "Cut to 800 × 600 of 1600 × 1200".
viewer-edit-cut-to = Bijsnijden tot { $width } × { $height } van { $fullWidth } × { $fullHeight }
viewer-edit-leave-title = Verlaten zonder te bewaren?
viewer-edit-leave = Verlaten
viewer-edit-kept = Bewaard als { $name }
viewer-edit-not-kept = De bewerkte afbeelding kon niet worden bewaard
viewer-edit-not-opened = De afbeelding kon niet worden geopend om te bewerken
viewer-edit-too-large-title = Te groot om te bewerken
viewer-edit-too-large-message = De afbeelding is groter dan { $most } MB, en groter mag een afbeelding niet zijn. Er kan een kleinere kopie worden gemaakt, en die kan worden bewerkt.
viewer-edit-make-smaller = Een kleinere kopie maken

# Sources in tabs, bookmarks in a file (docs/plans/sources-in-tabs-bookmarks-and-the-scrolling-of-pages.md).
viewer-tabs = Tabbladen
viewer-tab-add = Een bestand toevoegen…
viewer-tab-add-title = Bestanden aan de tabbladen toevoegen
viewer-tab-menu = Het menu van het tabblad
viewer-tab-close = Het tabblad sluiten
viewer-tab-close-others = De andere tabbladen sluiten
viewer-tab-again = Opnieuw openen in een nieuw tabblad
viewer-tab-in-library = In Bestanden tonen
viewer-tab-gone = Niet meer tussen je bestanden
viewer-tabs-none = Hier zijn nog geen bestanden
# The tooltip of the document's name in the cell of a file side.
viewer-sources-of = De tabbladen van { $name }
viewer-places = Bladwijzers en inhoud
viewer-bookmark-here = Bladwijzer toevoegen
viewer-bookmarks = Bladwijzers
viewer-bookmarks-none = Nog geen bladwijzers
# The default name of a bookmark, and the small page said beside one.
viewer-bookmark-page = Pagina { $label }
viewer-bookmark-name = De naam van de bladwijzer
viewer-bookmark-rename = Hernoemen
viewer-bookmark-remove = Verwijderen
viewer-bookmark-not-kept = De bladwijzers konden niet worden bewaard
viewer-contents = Inhoud
viewer-contents-none = Geen inhoudsopgave

# The tabs opened, files by their references, a file read in the library (docs/plans/the-tabs-opened-files-by-their-references-and-a-file-read-in-the-library.md).
viewer-back = Terug

# Printing (docs/plans/printing.md, record 0075).
# The button in the bar of a file, and in the dialog of its pages, that prints.
viewer-print = Afdrukken…
# The dialog that asks which pages of a PDF to print, before they are drawn.
viewer-print-pages = Af te drukken pagina's
viewer-print-all = { $count ->
    [one] De ene pagina
   *[other] Alle { $count } pagina's
}
# "From [3] to [10]": the words around two fields of page numbers.
viewer-print-from = Van
viewer-print-to = tot en met
# Told while the pages are drawn for printing, before the system's dialog opens.
viewer-print-drawing = { $count ->
    [one] Eén pagina wordt getekend voor het afdrukken…
   *[other] { $count } pagina's worden getekend voor het afdrukken…
}
viewer-print-stop = Stoppen
viewer-print-failed = De pagina's konden niet worden getekend voor het afdrukken

# The button in the bar: words selected are a new document in the Inbox; with none, a part of the page is marked with the pointer.
viewer-to-notebook = Naar de Inbox
# The pages while a part of one is being marked.
viewer-mark-part = Markeer een deel van de pagina
# The menu at the button, where the file belongs to more than one reference.
viewer-to-notebook-which = Welke referentie?

# An image split in two (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 4).
viewer-edit-split = Splitsen
viewer-edit-split-line = Splitslijn
viewer-edit-split-order = Volgorde van de pagina's
viewer-edit-split-left-first = Linkerpagina eerst
viewer-edit-split-right-first = Rechterpagina eerst
viewer-edit-cut-away = Wegsnijden
viewer-edit-cut-none = Niets
viewer-edit-cut-little = Een beetje
viewer-edit-cut-more = Meer
viewer-edit-keep-split = Als twee bestanden bewaren
# Where the image split is the picture of an element, which the two take the place of, each an element.
viewer-edit-keep-split-in-place = Als twee afbeeldingen bewaren
viewer-edit-split-kept = De afbeelding is in twee bestanden gesplitst

# Straightening a crooked scan (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 7).
viewer-edit-straighten = Rechtzetten
viewer-edit-angle = { $degrees }°
viewer-edit-straighten-find = Zoeken
viewer-edit-no-lines = Geen tekstregels gevonden

# One edit kept for all the pictures that stand under one element (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, later stage 8): said where the element is not named (pictures-keep-all-under names it).
viewer-edit-keep-all = Voor alle bewaren

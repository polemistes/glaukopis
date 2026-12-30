# A file of the library shown in a side of the window: its pages, its bar, and what can go wrong.

viewer-file = Tiedosto
# The page in view, of how many: "Page 3 of 271".
viewer-page-of = Sivu { $page } / { $count }
# The number the page has in print, where it differs from its count: shown after the count, small.
viewer-printed = ({ $label })
viewer-go-to-page = Siirry sivulle
viewer-fit-width = Sovita leveyteen
viewer-zoom-percent = { $percent } %
viewer-not-drawn = Tätä sivua ei voitu piirtää: { $why }
viewer-not-found = Tiedosto ei ole enää tiedostojesi joukossa.
viewer-locked = Tiedosto vaatii salasanan, eikä sitä voi näyttää.
viewer-not-shown = Tämäntyyppistä tiedostoa ei voi näyttää täällä: avaa se toisessa ohjelmassa.
viewer-loading = Avataan tiedostoa…
# The zoom of an image, fitted: all of it seen, however small that makes it.
viewer-fit-image = Sovita näkymään
# The field in which a zoom is written, in percent.
viewer-zoom-field = Zoomaus prosentteina
viewer-zoom-choose = Valitse zoomaus
viewer-files-menu = Tiedostot
viewer-files-search = Etsi tiedosto
viewer-tree-empty = Täällä ei ole vielä mitään

# A simple image editor (docs/plans/a-simple-image-editor.md): the button in the bar, the row under it, and what it says.
viewer-edit = Muokkaa
viewer-edit-turn-left = Käännä vasemmalle
viewer-edit-turn-right = Käännä oikealle
viewer-edit-flip-sideways = Peilaa vaakasuunnassa
viewer-edit-flip-over = Peilaa pystysuunnassa
viewer-edit-crop = Rajaa
viewer-edit-brightness = Kirkkaus
viewer-edit-contrast = Kontrasti
viewer-edit-saturation = Värikylläisyys
# How much of a colour the image has, 100 being as it is.
viewer-edit-percent = { $percent } %
# Puts one slider back at 100 %.
viewer-edit-as-it-was = Palauta
viewer-edit-start-again = Aloita alusta
viewer-edit-keep = Säilytä uutena tiedostona
# Where the image edited is the picture of an element, which the edited image takes the place of.
viewer-edit-keep-in-place = Säilytä
# The size the crop cuts to, of the size of the whole: "Cut to 800 × 600 of 1600 × 1200".
viewer-edit-cut-to = Rajataan kokoon { $width } × { $height }, koko kuva { $fullWidth } × { $fullHeight }
viewer-edit-leave-title = Poistutaanko säilyttämättä?
viewer-edit-leave = Poistu
viewer-edit-kept = Säilytetty nimellä { $name }
viewer-edit-not-kept = Muokattua kuvaa ei voitu säilyttää
viewer-edit-not-opened = Kuvaa ei voitu avata muokattavaksi
viewer-edit-too-large-title = Liian suuri muokattavaksi
viewer-edit-too-large-message = Kuva on suurempi kuin { $most } Mt, joka on kuvan enimmäiskoko. Siitä voi tehdä pienemmän kopion ja muokata sitä.
viewer-edit-make-smaller = Tee pienempi kopio

# Sources in tabs, bookmarks in a file (docs/plans/sources-in-tabs-bookmarks-and-the-scrolling-of-pages.md).
viewer-tabs = Välilehdet
viewer-tab-add = Lisää tiedosto…
viewer-tab-add-title = Lisää tiedostoja välilehtiin
viewer-tab-menu = Välilehden valikko
viewer-tab-close = Sulje välilehti
viewer-tab-close-others = Sulje muut välilehdet
viewer-tab-again = Avaa uudelleen uudessa välilehdessä
viewer-tab-in-library = Näytä tiedostoissa
viewer-tab-gone = Ei enää tiedostojesi joukossa
viewer-tabs-none = Täällä ei ole vielä tiedostoja
# The tooltip of the document's name in the cell of a file side.
viewer-sources-of = Asiakirjan { $name } välilehdet
viewer-places = Kirjanmerkit ja sisällysluettelo
viewer-bookmark-here = Lisää kirjanmerkki
viewer-bookmarks = Kirjanmerkit
viewer-bookmarks-none = Ei vielä kirjanmerkkejä
# The default name of a bookmark, and the small page said beside one.
viewer-bookmark-page = Sivu { $label }
viewer-bookmark-name = Kirjanmerkin nimi
viewer-bookmark-rename = Nimeä uudelleen
viewer-bookmark-remove = Poista
viewer-bookmark-not-kept = Kirjanmerkkejä ei voitu säilyttää
viewer-contents = Sisällysluettelo
viewer-contents-none = Ei sisällysluetteloa

# The tabs opened, files by their references, a file read in the library (docs/plans/the-tabs-opened-files-by-their-references-and-a-file-read-in-the-library.md).
viewer-back = Takaisin

# Printing (docs/plans/printing.md, record 0075).
# The button in the bar of a file, and in the dialog of its pages, that prints.
viewer-print = Tulosta…
# The dialog that asks which pages of a PDF to print, before they are drawn.
viewer-print-pages = Tulostettavat sivut
viewer-print-all = { $count ->
    [one] Ainoa sivu
   *[other] Kaikki { $count } sivua
}
# "From [3] to [10]": the words around two fields of page numbers.
viewer-print-from = Alkaen
viewer-print-to = päättyen
# Told while the pages are drawn for printing, before the system's dialog opens.
viewer-print-drawing = { $count ->
    [one] Piirretään yhtä sivua tulostettavaksi…
   *[other] Piirretään { $count } sivua tulostettavaksi…
}
viewer-print-stop = Keskeytä
viewer-print-failed = Sivuja ei voitu piirtää tulostettaviksi

# The button in the bar: words selected are a new document in the Inbox; with none, a part of the page is marked with the pointer.
viewer-to-notebook = Saapuneisiin
# The pages while a part of one is being marked.
viewer-mark-part = Merkitse osa sivusta
# The menu at the button, where the file belongs to more than one reference.
viewer-to-notebook-which = Mikä lähde?

# An image split in two (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 4).
viewer-edit-split = Jaa
viewer-edit-split-line = Jakoviiva
viewer-edit-split-order = Sivujen järjestys
viewer-edit-split-left-first = Vasen sivu ensin
viewer-edit-split-right-first = Oikea sivu ensin
viewer-edit-cut-away = Leikataan pois
viewer-edit-cut-none = Ei mitään
viewer-edit-cut-little = Vähän
viewer-edit-cut-more = Enemmän
viewer-edit-keep-split = Säilytä kahtena tiedostona
# Where the image split is the picture of an element, which the two take the place of, each an element.
viewer-edit-keep-split-in-place = Säilytä kahtena kuvana
viewer-edit-split-kept = Kuva on jaettu kahdeksi tiedostoksi

# Straightening a crooked scan (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 7).
viewer-edit-straighten = Suorista
viewer-edit-angle = { $degrees }°
viewer-edit-straighten-find = Etsi
viewer-edit-no-lines = Tekstirivejä ei löytynyt

# One edit kept for all the pictures that stand under one element (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, later stage 8): said where the element is not named (pictures-keep-all-under names it).
viewer-edit-keep-all = Säilytä kaikille

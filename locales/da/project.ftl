# A project: its view, the bar over the map, what is done to elements, and
# the panels at the side with the references and the pictures.

project-list-unreadable = Projekterne kunne ikke læses

## The view of a project

project-open-failed = Projektet kunne ikke åbnes
# Shown under the words above when nothing more is known of why.
project-open-failed-detail = Projektet kunne ikke åbnes.
# Said in the place of a project that is not opened because a later version of Glaukopis has written in it, in a form of the texts this version does not know.
project-later = Dette projekt er skrevet af en nyere version af Glaukopis. Opdater Glaukopis for at åbne det.
# Asked at the start, before anything else is shown, where projects made by an earlier version of Glaukopis are on the computer: they are converted to this version, or the program is left with nothing changed. "Convert" and "Quit" are the two buttons of the question.
project-shaping-title = Projekter fra en tidligere version
project-shaping-message = { $count ->
    [one] Et projekt er lavet af en tidligere version af Glaukopis. Det konverteres til denne version nu, og som det var, gemmes det blandt dets tidligere versioner.
   *[other] { $count } projekter er lavet af en tidligere version af Glaukopis. De konverteres til denne version nu, og som de var, gemmes de blandt deres tidligere versioner.
}
project-shaping-convert = Konvertér
project-shaping-quit = Afslut
# Said in the otherwise empty window at the start, while the projects are read to see whether any was made by an earlier version.
project-shaping-looking = Ser projekterne igennem
# Said in the otherwise empty window while the projects are converted: how many are done, of how many.
project-shaping-converting = Konverterer projekterne: { $done } af { $count }
# Said after the start where a project made by an earlier version could not be read or converted.
project-shaped-failed = { $count ->
    [one] Et projekt lavet af en tidligere version kunne ikke opdateres. Det prøves igen ved næste start.
   *[other] { $count } projekter lavet af en tidligere version kunne ikke opdateres. De prøves igen ved næste start.
}
project-back = Tilbage til projekterne
project-fetching = Henter projektet
project-fetching-offline = Serveren kan ikke nås. Projektet hentes, når det kan lade sig gøre.
project-fetching-on-the-way = Det er på vej fra serveren.
project-name = Projektets navn
project-rename = Omdøb projektet
project-not-saved = Ikke gemt
project-redo = Gentag
project-view-this = Visning af dette kort
project-diagram = Diagram
project-text = Tekst
project-surface = Flade
project-one-at-a-time = Ét ad gangen
project-side-by-side = Delt visning
# The menu of the Split view button: what the second side shows.
project-beside-this = Dette element, som diagram og tekst
project-beside-element = Et andet element…
project-beside-project = Et andet projekt…
project-beside-element-title = Ved siden af: vælg et element
project-beside-show = Vis ved siden af
project-beside-title = Ved siden af: vælg et projekt
project-beside-subtitle = Et projekt, eller et element i dets træ, der skal vises ved siden af dette
project-close-side = Luk visningen
project-references = Referencer
project-pictures = Billeder
project-side-tabs = Hvad dokumentpanelet viser
project-side-map = Kort
project-between-maps = Mellem de to kort
project-between-preview = Mellem vinduets sider og ombrydningen
project-between-pictures = Mellem vinduets sider og billederne
project-between-references = Mellem vinduets sider og dokumentpanelet

## When the sharing ends from the other side

project-unshared = Projektet deles ikke længere
project-unshared-this = Dette projekt deles ikke længere
project-left-out = Du er ikke længere blandt deltagerne
project-unshared-unfetched = Det var ikke hentet, så der er intet af det på denne computer.
project-unshared-not-removed = Projektet var ikke hentet og kunne ikke fjernes fra projektlisten
project-unshared-kept = Den, der delte det, har taget det af serveren. Du beholder projektet, som det er nu, og kan arbejde videre på det på egen hånd.
project-left-out-kept = Du beholder projektet, som det er nu, og kan arbejde videre på det på egen hånd. Det, de andre skriver efter dette, når ikke frem til dig.
project-understood = Forstået

## Files dropped on the project

project-drop-picture = Slip et billede på det element, det hører til
project-cited-in = { $count ->
    [one] Referencen er citeret i »{ $name }«
   *[other] { $count } referencer er citeret i »{ $name }«
}
# As above, where the element has no name.
project-cited-in-element = { $count ->
    [one] Referencen er citeret i elementet
   *[other] { $count } referencer er citeret i elementet
}

## The bar over the map: where one is, and what is done with the element in view

# The name of an element that has none.
project-untitled = Uden titel
project-where = Hvor du er
# The tooltip of the crumb of the parent of the element in view, in the path over a side.
project-up-hint = Op til »{ $name }« · Alt+Skift+Pil op
# The small round button by the element in view, in the diagram and the text: up to the element over it.
project-leave-map = Op til »{ $name }«
# The owl before the name of the project itself, in the first pane: up to all the projects.
# The sign of a project, read aloud, where it is shared.
project-badge-shared = { $name }, delt af dig
project-badge-joined = { $name }, som du deltager i
# Two projects side by side.
project-beside-failed = Projektet kunne ikke åbnes ved siden af dette
project-beside-no-comments = Kommentarerne er dem fra det projekt, du åbnede: åbn det andet for sig for at kommentere
# Said over the other pane while elements of one project are dragged over it.
project-copy-to-project = Kopiér til »{ $name }«
project-move-to-project = Flyt til »{ $name }«
project-document-into = Et dokument ind i det…
project-drop-on-map = Slip på et kort for at flytte dertil · hold Ctrl nede for at kopiere
project-open-beside = Åbn ved siden af
project-open-beside-hint = To kort side om side, så elementer kan flyttes mellem dem
# The count is of those found in the element in view, and under it.
project-found-hint = { $count } at gennemgå og gøre til kildehenvisninger
# Where an element came from: its sources and what is known of it, from its menu (record 0142).
project-from = Hvor det kom fra…
project-from-title = Hvor »{ $name }« kom fra
project-copied-to = Kopieret til »{ $name }«
project-moved-to = Flyttet til »{ $name }«
project-other-projects = Andre projekter
project-send-failed = Der kunne ikke skrives i »{ $project }«. Intet blev ændret her.
project-send-no-element = Elementet er ikke længere i det projekt.

## What is done to elements, in the diagram and in the text

project-write-text = Skriv dets tekst
project-associate = Knyt til…
project-leave-out = Udelad af dokumentet
# Whether the element's name is printed as a heading: as the document says (by the level in Look), or said of the element.
project-printed = Navnet som overskrift
project-printed-usual = Som dokumentet siger
project-printed-yes = Udskrives
project-printed-no = Udskrives ikke
# The arrangement of the element's pages (record 0153): as the document says, or one that comes with the program.
project-arrangement = Sideinddeling
project-arrangement-usual = Som dokumentet siger
# Copying or moving elements to the project itself, to one of its trees, or to another project.
project-copy-to = Kopiér til
project-cut = Klip
project-join = Slå sammen
project-joined = { $count } elementer slået sammen
project-cut-not-removed = Det udklippede blev sat ind, men kunne ikke fjernes fra det projekt, det kom fra
project-copy = Kopiér
# Pasting what was copied under the element the menu is of.
project-paste-under = Sæt ind under det
project-move-to = Flyt til
# Opening a dialog with the tree of the project, to choose where the elements go: first in Copy to and Move to.
project-choose-where = Vælg hvor…
# The title of the dialog that chooses where elements are copied to: the name of the one copied, or how many.
project-pick-copy-title = { $count ->
    [one] Kopiér »{ $name }« til
   *[other] Kopiér { $count } elementer til
}
project-pick-move-title = { $count ->
    [one] Flyt »{ $name }« til
   *[other] Flyt { $count } elementer til
}
# The buttons of the dialog, saying what will be done with the element chosen.
project-pick-copy = Kopiér hertil
project-pick-move = Flyt hertil
project-pick-find = Find et element ved navn
project-pick-none = Intet element har det navn
# Why an element cannot be chosen, when it is hovered.
project-pick-itself = Et element kan ikke flyttes ind i sig selv eller i det, der er under det
project-pick-loop = Dokumentet ville indeholde sig selv
project-tidy-branch = Ryd op i denne gren
project-place-automatically = Placer automatisk
project-itself-stays = Selve projektet bliver
project-itself-stays-detail = Slet projektet fra listen.
# One element was deleted, with the elements that were under it.
project-deleted = { $under ->
    [0] »{ $name }« blev slettet
    [one] »{ $name }« blev slettet, med { $under } element under det
   *[other] »{ $name }« blev slettet, med { $under } elementer under det
}
project-deleted-many = { $count ->
    [one] { $count } element slettet
   *[other] { $count } elementer slettet
}

project-delete-busy-title = Nogen skriver her
# $names: those who are at what would be deleted, as a list.
project-delete-busy-message = { $names } { $count ->
    [one] er
   *[other] er
} i gang i det, der ville blive slettet. Det, der skrives der nu, ville gå tabt med det og kan ikke hentes tilbage.
project-delete-busy-confirm = Slet alligevel

## An element, open for writing, and as it is shown when the pointer rests on it

project-element = Element
project-name-placeholder = Navn
project-write-here = Skriv her. Skriv @ for at henvise.
project-words = { $count ->
    [one] { $count } ord
   *[other] { $count } ord
}
project-read-on = Dobbeltklik for at læse videre
project-left-out-of-document = Udeladt af dokumentet

## The panels at the side: the references and the pictures

# The two choices of the references: those the project cites anywhere in it, or every one of the library.
project-references-cited = Citeret
# The two choices of the images: those the figures of the project show, or every one of the library.
project-pictures-used = Brugt
# The second choice of both lists.
project-all = Alle
project-nothing-found = Intet fundet
project-edit-reference = Rediger referencen…
# The label of the plus that opens the menu of adding references: a new one, or from files and text.
project-add-references = Tilføj referencer
project-which-references = Hvilke referencer
project-search-references = Søg i referencerne
project-library-empty = Dit bibliotek er tomt
project-library-empty-hint = Tilføj en reference, eller importer dem, du har.
project-no-references = Ingen referencer endnu
project-no-references-hint = Det, du henviser til, mens du skriver, står her. For at henvise skal du vælge Henvis over teksten eller skrive @.
project-cited-in-heading = Citeret i
project-not-cited = Ikke citeret i dette projekt.
project-references-drag = Træk en reference ind i en tekst for at henvise til den dér, eller hen på et element for at henvise til den sidst i dets tekst.
# The count is of the references the project cites that the library lacks.
project-references-foreign = { $count ->
    [one] { $count } i dette projekt er ikke i dit bibliotek.
   *[other] { $count } i dette projekt er ikke i dit bibliotek.
}
project-open-picture = Åbn…
project-put-into-text = Sæt det ind i teksten
project-add-pictures = Tilføj billeder fra filer
project-which-pictures = Hvilke billeder
project-search-pictures = Søg i billederne
project-a-picture = Et billede
project-not-on-computer = Ikke på denne computer
project-nothing-said = Der er intet sagt om det endnu
project-no-pictures = Ingen billeder endnu
project-no-pictures-hint = Billederne i projektets figurer står her. Alle bibliotekets billeder står under Alle.
project-pictures-drag = Træk et billede ind i en tekst for at lave en figur af det dér, eller hen på et element for at sætte det sidst i dets tekst.
# The count is of the images that are used and are not among the files of this computer.
project-pictures-absent-project = { $count ->
    [one] { $count } i dette projekt er ikke på denne computer.
   *[other] { $count } i dette projekt er ikke på denne computer.
}

## Shared by the diagram and the text

# A count of elements that stands alone, as a label of what is dragged.
project-elements = { $count ->
    [one] { $count } element
   *[other] { $count } elementer
}
# One of the others who work on a shared project is at an element.
project-other-here = { $name } er her
project-link-placeholder = Hvordan de hænger sammen
project-link-label = Associationens mærkat
# The menu of an association, in the diagram and in the margin of the text.
project-link-arrow = Pil
project-link-arrow-none = Ingen
# An arrow that points at the element named.
project-link-arrow-to = Mod »{ $name }«
project-link-arrow-both = Begge veje
project-link-colour = Farve
project-link-colour-none = Ingen

## A copy and its original.
copy-title = Kopien og dens original
copy-from = Kopieret fra »{ $name }«
copy-original-changed = Originalen er ændret, siden den blev kopieret, eller siden det sidst blev set.
copy-original-same = Originalen er, som den var, da den blev kopieret.
copy-original-unknown = Om originalen er ændret, siden den blev kopieret, vides ikke: kopien blev lavet, før det blev gemt.
copy-original-gone = Originalen er der ikke længere.
copy-how-shown = Nedenfor står det, kun originalen har, gennemstreget, og det, kun denne kopi har, markeret.
copy-alike = Deres navne og tekster er ens. De kan være forskellige i det, der ikke er ord: kildehenvisninger, billeder, mærker.
copy-only-original = Kun i originalen
copy-only-copy = Kun i denne kopi
copy-go = Gå til originalen
copy-seen = Behold denne kopi, som den er
copy-take = Tag originalens navn og tekst
copy-changed-mark = Originalen er ændret, siden dette blev kopieret
copy-compare = Sammenlign med originalen…
copy-copied-from = Kopieret fra »{ $name }«
copy-copied-from-changed = Kopieret fra »{ $name }«, som er ændret siden

## How far the writing of an element has come, as its writer says.
status = Status
status-idea = Idé
status-draft = Udkast
status-done = Færdig
status-none = Ingen status
# Of an element, where its status is shown: "Draft · 340 words".
status-of = { $status } · { $count ->
    [one] { $count } ord
   *[other] { $count } ord
}
status-count-idea = { $count ->
    [one] { $count } idé
   *[other] { $count } idéer
}
status-count-draft = { $count ->
    [one] { $count } udkast
   *[other] { $count } udkast
}
status-count-done = { $count ->
    [one] { $count } færdigt
   *[other] { $count } færdige
}
# The words of the drafts and of what is done, in a map.
status-words-written = { $count ->
    [one] { $count } ord skrevet
   *[other] { $count } ord skrevet
}
status-progress = Hvor langt kortet er kommet

## The path over each side, and the sides (stage 4 of the list, the path and the window as it was left)
# The chevron at the start of a path, which opens the menu of all projects.
project-all-projects-menu = Alle projekter
# The crumb … in a path too long for its cell, whose menu has the crumbs hidden behind it.
project-path-hidden = Mere af stien
project-switch-sides = Byt side

## Stage 3 of the sides, the panes and the bars (agent "bars")
project-bar-typesetting = Ombrydning
project-bar-document = Dokument
project-badge-offline = serveren kan ikke nås
project-badge-refused = serveren tager ikke imod de seneste ændringer

## Export and print from the bar of a side (record 0091)
# The buttons in the bar of a side that print and export its document, whether the typesetting pane is open or not.
project-bar-print = Udskriv…
project-bar-export = Eksporter…
# Told at once when a document is printed with the typesetting pane closed, while the pages are set.
project-print-setting = Ombryder siderne…

## Fewer words, stage 2 (agent "chrome"): the clone, which has nothing of its own but its name.

project-clone-other = Klon af et andet element…
# The submenu of a clone, and the mark of a clone in the diagram: the original's name.
project-clone-of = Klon af »{ $name }«
project-clone-choose = Vælg et andet element…
project-clone-go = Gå til originalen
project-clone-none = Ikke længere en klon
# The dialog with the tree of the project, choosing the original of a clone.
project-pick-clone-title = Hvilket element skal klones ind i »{ $name }«?
project-pick-clone = Klon det
project-pick-clone-self = Et element kan ikke være en klon af sig selv
project-add-child = Tilføj underelement
project-add-sibling = Tilføj element på samme niveau
project-delete-promote = Slet og flyt underelementerne op
project-delete-with = Slet med underelementerne

## A file shown in a side of the window (2026-10-26).

project-show-file = Vis filen
# Where a work has several files: one item for each, by its name.
project-show-file-named = Vis »{ $name }«
# Over the document pane while the side that has the focus shows a file: the document is that of the other side.
project-document-of-other = Den anden sides dokument

# One place for files (ADR 0070): what the list of all the images says where there are none.
project-library-no-images = Biblioteket har ingen billeder
project-library-no-images-hint = Tilføj billeder fra filer, eller slip dem på en tekst.

# The tabs opened (docs/plans/the-tabs-opened-files-by-their-references-and-a-file-read-in-the-library.md).
project-beside-tabs = Projektets faner

# The element marked as the document (docs/plans/the-document-marked-in-the-tree.md).
# In the menu of an element; checked on the element that is the document, where choosing it takes the mark off.
project-make-document = Gør dette til dokumentet
# The sign of the element marked as the document, in the path, the list and the head of the typesetting pane.
project-the-document = Dokumentet

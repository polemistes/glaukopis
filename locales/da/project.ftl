# A document: its view, the bar over it, what is done to elements, and
# the panels at the side with the references and the pictures.

project-list-unreadable = Dokumenterne kunne ikke læses

## The view of a document

project-open-failed = Dokumentet kunne ikke åbnes
# Shown under the words above when nothing more is known of why.
project-open-failed-detail = Dokumentet kunne ikke åbnes.
# Said in the place of a document that is not opened because a later version of Glaukopis has written in it, in a form of the texts this version does not know.
project-later = Dette dokument er skrevet af en nyere version af Glaukopis. Opdater Glaukopis for at åbne det.
# Said where a document has images or tables with captions as an earlier version wrote them.
project-earlier = Dette dokument er skrevet af en tidligere version af Glaukopis og er ikke konverteret, så det kan ikke åbnes. Intet i det er ændret.
# The same on a phone, which converts nothing.
project-earlier-phone = Dette dokument er skrevet af en tidligere version af Glaukopis. Åbn det først på en computer.
# Asked at the start, before anything else is shown, where documents made by an earlier version of Glaukopis are on the computer: they are converted to this version, or the program is left with nothing changed. "Convert" and "Quit" are the two buttons of the question.
project-shaping-title = Dokumenter fra en tidligere version
project-shaping-message = { $count ->
    [one] Et dokument er lavet af en tidligere version af Glaukopis. Det konverteres nu til denne version og gemmes også, som det var, blandt sine tidligere versioner.
   *[other] { $count } dokumenter er lavet af en tidligere version af Glaukopis. De konverteres nu til denne version, og hvert af dem gemmes også, som det var, blandt sine tidligere versioner.
}
project-shaping-convert = Konvertér
project-shaping-quit = Afslut
# Said in the otherwise empty window at the start, while the documents are read to see whether any was made by an earlier version.
project-shaping-looking = Ser dokumenterne igennem
# Said in the otherwise empty window while the documents are converted: how many are done, of how many.
project-shaping-converting = Konverterer dokumenterne: { $done } af { $count }
# Said in the otherwise empty window before the documents are converted, where the writer has more computers that are synchronized: what they have sent is fetched first. Beside it stands "Convert without waiting".
project-shaping-waiting = Venter på dine andre computere, så intet af det, de har sendt, udelades
# Said after the converting, over a list of the names of the documents that could not be converted. "Try again" and "Go on" are the two buttons.
project-shaping-failed-title = { $count ->
    [one] Et dokument kunne ikke konverteres
   *[other] { $count } dokumenter kunne ikke konverteres
}
project-shaping-failed-message = { $count ->
    [one] Det beholdes, som det var, og prøves igen, når det åbnes.
   *[other] De beholdes, som de var, og hvert af dem prøves igen, når det åbnes.
}
project-shaping-go-on = Fortsæt
project-fetching = Henter dokumentet
project-fetching-on-the-way = Det er på vej fra serveren.
project-not-saved = Ikke gemt
# Said where a document that is shown no longer cannot be written to the disk.
project-kept-open = De seneste ændringer i »{ $name }« kunne ikke gemmes. Det forbliver åbent, til de er gemt.
project-redo = Gentag
project-view-this = Visning af dette dokument
project-diagram = Diagram
project-text = Tekst
project-one-at-a-time = Ét ad gangen
project-side-by-side = Delt visning
# The menu of the Split view button: what the second side shows.
project-beside-this = Dette element, som diagram og tekst
project-beside-element = Et andet element…
project-beside-project = Et andet dokument…
project-beside-element-title = Ved siden af: vælg et element
project-beside-show = Vis ved siden af
project-beside-title = Ved siden af: vælg et dokument
project-close-side = Luk visningen
project-references = Referencer
project-pictures = Billeder
project-side-tabs = Hvad dokumentpanelet viser
project-between-maps = Mellem de to sider
project-between-pictures = Mellem vinduets sider og billederne
project-between-references = Mellem vinduets sider og dokumentpanelet

## When the sharing ends from the other side

project-unshared = Dokumentet deles ikke længere
project-unshared-this = Dette dokument deles ikke længere
project-left-out = Du er ikke længere blandt deltagerne
project-unshared-unfetched = Det var ikke hentet, så der er intet af det på denne computer.
project-unshared-not-removed = Dokumentet var ikke hentet og kunne ikke fjernes fra dokumentlisten
project-unshared-kept = Den, der delte det, har taget det af serveren. Du beholder dokumentet, som det er nu, og kan arbejde videre på det på egen hånd.
project-left-out-kept = Du beholder dokumentet, som det er nu, og kan arbejde videre på det på egen hånd. Det, de andre skriver efter dette, når ikke frem til dig.
project-understood = Forstået

## Files dropped on the document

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

## The bar over a document: where one is, and what is done with the element in view

# The name of an element that has none.
project-untitled = Uden titel
project-where = Hvor du er
# The tooltip of the crumb of the parent of the element in view, in the path over a side.
project-up-hint = Op til »{ $name }« · Alt+Skift+Pil op
# Up to the element over the one in view: the arrow before the path over a side, the item in the menu of the element in view, and the small round button by it in the diagram.
project-leave-map = Op til »{ $name }«
# The owl before the name of the document itself, in the first pane: up to all the documents.
# The sign of a document, read aloud, where it is shared.
project-badge-shared = { $name }, delt af dig
project-badge-joined = { $name }, som du deltager i
# Said over the other pane while elements of one document are dragged over it.
project-copy-to-project = Kopiér til »{ $name }«
project-move-to-project = Flyt til »{ $name }«
project-document-into = En fil ind i det…
# Where an element came from: its sources and what is known of it, from its menu (record 0142).
project-from = Hvor det kom fra…
project-from-title = Hvor »{ $name }« kom fra
project-copied-to = Kopieret til »{ $name }«
project-moved-to = Flyttet til »{ $name }«
project-other-projects = Andre dokumenter
project-send-failed = Der kunne ikke skrives i »{ $project }«. Intet blev ændret her.
project-send-no-element = Elementet er ikke længere i det dokument.

## What is done to elements, in the diagram and in the text

project-write-text = Skriv dets tekst
project-associate = Knyt til…
project-leave-out = Udskrives ikke
# Of an element that is in no running text, and is printed where a box on the pages shows it: in its menu, and where it stands.
project-only-in-boxes = Kun i bokse
# Whether the element's name is printed as a heading: as the document says (by the level in Look), or said of the element.
project-printed = Navnet som overskrift
project-printed-usual = Som dokumentet siger
project-printed-yes = Vises
project-printed-no = Vises ikke
# What an element is set as in its document, in place of what it is by where it stands: a level (Part, Chapter) or an other part (Preface).
project-set-as = Sæt som
# Of the top of a project: a part is put in under it.
project-insert-part = Del
project-set-as-stands = Som det står
project-set-as-levels = Niveauer
project-set-as-others = Andre dele
project-set-as-more = Flere…
project-set-as-own = En egen del…
project-set-as-own-title = En egen del
project-set-as-own-called = Navn
project-set-as-own-create = Opret
# Whether the name of an element has a number before it, as 2.1: as the document has it (by its type), or said of the element.
project-number = Nummer
project-number-usual = Som dokumentet har det
project-number-yes = Med nummer
project-number-no = Uden nummer
# Copying or moving elements to the document itself, to one of its trees, or to another document.
project-copy-to = Kopiér til
project-cut = Klip
project-join = Slå sammen
project-joined = { $count } elementer slået sammen
project-cut-not-removed = Det, der blev klippet, blev sat ind, men kunne ikke fjernes fra det dokument, det kom fra
project-copy = Kopiér
# Pasting what was copied under the element the menu is of.
project-paste-under = Sæt ind under det
project-move-to = Flyt til
# Opening a dialog with the tree of the document, to choose where the elements go: first in Copy to and Move to.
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
project-tidy-branch = Ryd op i denne gren
project-place-automatically = Placer automatisk
project-itself-stays = Selve dokumentet bliver
project-itself-stays-detail = Slet dokumentet fra listen.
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
project-left-out-of-document = Udskrives ikke

## The panels at the side: the references and the pictures

# The two choices of the references: those the document cites anywhere in it, or every one of the library.
project-references-cited = Citeret
# The two choices of the images: those the texts of the document show, or every one of the library.
project-pictures-used = Brugt
# The second choice of both lists.
project-all = Alle
project-nothing-found = Intet fundet
project-edit-reference = Rediger referencen…
# The label of the plus that opens the menu of adding references: a new one, or from files and text.
project-add-references = Tilføj referencer
project-which-references = Hvilke referencer
project-search-references = Søg i referencerne
project-library-empty = Ingen referencer endnu
project-library-empty-hint = Tilføj en reference, eller importer dem, du har.
project-no-references = Ingen referencer endnu
project-no-references-hint = Det, du henviser til, mens du skriver, står her. For at henvise skal du vælge Henvis over teksten eller skrive @.
project-cited-in-heading = Citeret i
project-not-cited = Ikke citeret i dette dokument.
project-references-drag = Træk en reference ind i en tekst for at henvise til den dér, eller hen på et element for at henvise til den sidst i dets tekst.
# The count is of the references the document cites that the library lacks.
project-references-foreign = { $count ->
    [one] { $count } i dette dokument er ikke blandt dine referencer.
   *[other] { $count } i dette dokument er ikke blandt dine referencer.
}
project-open-picture = Åbn…
project-put-into-text = Sæt det ind i teksten
project-add-pictures = Tilføj billeder fra filer
project-which-pictures = Hvilke billeder
project-search-pictures = Søg i billederne
project-a-picture = Et billede
project-not-on-computer = Ikke på denne computer
# An image whose file has no Description (files.ftl): its caption, which stands in the text, is another thing.
project-nothing-said = Ingen beskrivelse
project-no-pictures = Ingen billeder endnu
project-no-pictures-hint = Billederne i dokumentets tekster står her. Alle billeder blandt dine filer står under Alle.
project-pictures-drag = Træk et billede ind i en tekst for at sætte det ind dér, eller hen på et element for at sætte det sidst i dets tekst.
# The count is of the images that are used and are not among the files of this computer.
project-pictures-absent-project = { $count ->
    [one] { $count } i dette dokument er ikke på denne computer.
   *[other] { $count } i dette dokument er ikke på denne computer.
}

## Shared by the diagram and the text

# A count of elements that stands alone, as a label of what is dragged.
project-elements = { $count ->
    [one] { $count } element
   *[other] { $count } elementer
}
# One of the others who work on a shared document is at an element.
project-other-here = { $name } er her
project-link-placeholder = Ord
project-link-label = Associationens ord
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
# The words of the drafts and of what is done, in a document.
status-words-written = { $count ->
    [one] { $count } ord skrevet
   *[other] { $count } ord skrevet
}
status-progress = Fremskridt

## The path over each side, and the sides (stage 4 of the list, the path and the window as it was left)
# The chevron at the start of a path, which opens the menu of all documents.
# The crumb … in a path too long for its cell, whose menu has the crumbs hidden behind it.
project-path-hidden = Mere af stien
project-switch-sides = Byt side

## Stage 3 of the sides, the panes and the bars (agent "bars")
project-bar-document = Dokument
project-badge-offline = serveren kan ikke nås
project-badge-refused = serveren tager ikke imod de seneste ændringer

## Export and print from the bar of a side (record 0091)
# The buttons in the bar of a side that print and export its document, whether the typesetting pane is open or not.
project-bar-print = Udskriv…
project-bar-export = Eksporter…
# Beside Print… in More: the document printed as a booklet, the pages two to a sheet, folded and stapled.
project-bar-print-booklet = Udskriv som hæfte…
# Told at once when a document is printed with the typesetting pane closed, while the pages are set.
project-print-setting = Ombryder siderne…

## Fewer words, stage 2 (agent "chrome")

project-add-child = Tilføj underelement
project-add-sibling = Tilføj element på samme niveau
project-delete-promote = Slet og flyt underelementerne op
# An element deleted, and what is under its name kept: the text at the end of what stands before it,
# the sub-elements one level up.
project-delete-keep-text = Slet, og behold teksten
project-delete-keep-all = Slet, og behold teksten og underelementerne
project-delete-with = Slet med underelementerne

## A file shown in a side of the window (2026-10-26).

project-show-file = Vis filen
# Where a work has several files: one item for each, by its name.
project-show-file-named = Vis »{ $name }«
# Over the document pane while the side that has the focus shows a file: the document is that of the other side.
project-document-of-other = Den anden sides dokument

# One place for files (ADR 0070): what the list of all the images says where there are none.
project-library-no-images = Der er ingen billeder blandt dine filer
project-library-no-images-hint = Tilføj billeder fra filer, eller slip dem på en tekst.

# The tabs opened (docs/plans/the-tabs-opened-files-by-their-references-and-a-file-read-in-the-library.md).
project-beside-tabs = Dokumentets faner
project-beside-surface = En flade

# An element that is typeset by itself, with pages of its own.
# In the menu of an element; checked on one that is, where choosing it turns it off, and grey at the top, which always is.
project-make-document = Ombrydes herfra
# In the same menu: what is written in a new box on the pages goes in this element. Checked where it does.
project-new-texts-here = Nye tekster her
# The sign of such an element, in the path, the list and the diagram.
project-the-document = Ombrydes herfra

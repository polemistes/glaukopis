# Et dokument: visningen av det, linjen over kartet, det som gjøres med
# elementer, og panelene ved siden av med referansene og bildene.

project-list-unreadable = Dokumentene kunne ikke leses

## Visningen av et dokument

project-open-failed = Dokumentet kunne ikke åpnes
project-open-failed-detail = Dokumentet kunne ikke åpnes.
# Said in the place of a project that is not opened because a later version of Glaukopis has written in it, in a form of the texts this version does not know.
project-later = Dette dokumentet er skrevet av en nyere versjon av Glaukopis. Oppdater Glaukopis for å åpne det.
# Sagt der et dokument har bilder eller tabeller med bildetekster slik en tidligere versjon skrev dem.
project-earlier = Dette dokumentet har bildetekster fra en tidligere versjon av Glaukopis, og kan ikke åpnes. Ingenting i det er endret.
# Asked at the start, before anything else is shown, where projects made by an earlier version of Glaukopis are on the computer: they are converted to this version, or the program is left with nothing changed. "Convert" and "Quit" are the two buttons of the question.
project-shaping-title = Dokumenter fra en tidligere versjon
project-shaping-message = { $count ->
    [one] Et dokument er laget av en tidligere versjon av Glaukopis. Det konverteres til denne versjonen nå, og slik det var, tas det vare på blant de tidligere versjonene sine.
   *[other] { $count } dokumenter er laget av en tidligere versjon av Glaukopis. De konverteres til denne versjonen nå, og slik de var, tas de vare på blant de tidligere versjonene sine.
}
project-shaping-convert = Konverter
project-shaping-quit = Avslutt
# Said in the otherwise empty window at the start, while the projects are read to see whether any was made by an earlier version.
project-shaping-looking = Ser gjennom dokumentene
# Said in the otherwise empty window while the projects are converted: how many are done, of how many.
project-shaping-converting = Konverterer dokumentene: { $done } av { $count }
# Said after the start where a project made by an earlier version could not be read or converted.
project-shaped-failed = { $count ->
    [one] Et dokument laget av en tidligere versjon kunne ikke oppdateres. Det prøves igjen ved neste start.
   *[other] { $count } dokumenter laget av en tidligere versjon kunne ikke oppdateres. De prøves igjen ved neste start.
}
project-back = Tilbake til dokumentene
project-fetching = Henter dokumentet
project-fetching-offline = Serveren kan ikke nås. Dokumentet hentes når det lar seg gjøre.
project-fetching-on-the-way = Det er på vei fra serveren.
project-name = Navnet på dokumentet
project-rename = Gi dokumentet nytt navn
project-not-saved = Ikke lagret
project-redo = Gjør om
project-view-this = Visning av dette kartet
project-diagram = Diagram
project-text = Tekst
project-one-at-a-time = Ett om gangen
project-side-by-side = Delt visning
project-beside-this = Dette elementet, som diagram og tekst
project-beside-element = Et annet element …
project-beside-project = Et annet dokument …
project-beside-element-title = Ved siden av: velg et element
project-beside-show = Vis ved siden av
project-beside-title = Ved siden av: velg et dokument
project-close-side = Lukk visningen
project-references = Referanser
project-pictures = Bilder
project-side-tabs = Hva dokumentpanelet viser
project-side-map = Kart
project-between-maps = Mellom de to kartene
project-between-pictures = Mellom sidene og bildene
project-between-references = Mellom sidene og dokumentpanelet

## Når delingen avsluttes fra den andre siden

project-unshared = Dokumentet er ikke lenger delt
project-unshared-this = Dette dokumentet er ikke lenger delt
project-left-out = Du er ikke lenger med i samarbeidet
project-unshared-unfetched = Det var ikke hentet ennå, så ingenting av det er på denne datamaskinen.
project-unshared-not-removed = Dokumentet var ikke hentet, og kunne ikke fjernes fra listen over dokumenter
project-unshared-kept = Den som delte det, har tatt det bort fra serveren. Du beholder dokumentet slik det er nå, og kan arbeide videre med det på egen hånd.
project-left-out-kept = Du beholder dokumentet slik det er nå, og kan arbeide videre med det på egen hånd. Det de andre skriver etter dette, når ikke fram til deg.
project-understood = Forstått

## Filer som slippes på dokumentet

project-drop-picture = Slipp bildet på elementet det hører til
project-cited-in = { $count ->
    [one] Det er vist til referansen i «{ $name }»
   *[other] Det er vist til { $count } referanser i «{ $name }»
}
project-cited-in-element = { $count ->
    [one] Det er vist til referansen i elementet
   *[other] Det er vist til { $count } referanser i elementet
}

## Linjen over kartet: hvor du er, og det som gjøres med elementet du står i

project-untitled = Uten navn
project-where = Hvor du er
project-up-hint = Opp til «{ $name }» · Alt+Shift+Pil opp
project-leave-map = Opp til «{ $name }»
project-badge-shared = { $name }, delt av deg
project-badge-joined = { $name }, som du har blitt med i
project-beside-failed = Dokumentet kunne ikke åpnes ved siden av dette
project-beside-no-comments = Kommentarene hører til dokumentet du åpnet: åpne det andre for seg selv for å kommentere i det
project-copy-to-project = Kopier til «{ $name }»
project-move-to-project = Flytt til «{ $name }»
project-document-into = En fil inn i det …
project-drop-on-map = Slipp på et kart for å flytte dit · hold Ctrl for å kopiere
project-open-beside = Åpne ved siden av
project-from = Hvor det kom fra …
project-from-title = Hvor «{ $name }» kom fra
project-copied-to = Kopiert til «{ $name }»
project-moved-to = Flyttet til «{ $name }»
project-other-projects = Andre dokumenter
project-send-failed = Kunne ikke skrive i «{ $project }». Her er ingenting endret.
project-send-no-element = Elementet er ikke lenger i det dokumentet.

## Det som gjøres med elementer, i diagrammet og i teksten

project-write-text = Skriv teksten
project-associate = Knytt til …
project-leave-out = Skrives ikke ut
project-printed = Navnet som overskrift
project-printed-usual = Slik dokumentet sier
project-printed-yes = Skrives ut
project-printed-no = Skrives ikke ut
project-set-as = Sett som
project-insert-part = Del
project-set-as-stands = Slik det står
project-set-as-levels = Nivåer
project-set-as-others = Andre deler
project-set-as-more = Flere …
project-set-as-own = En egen del …
project-set-as-own-title = En egen del
project-set-as-own-called = Navn
project-set-as-own-placeholder = Mellomspill, nøkkelbegreper …
project-set-as-own-create = Opprett
project-number = Nummer
project-number-usual = Slik dokumentet har det
project-number-yes = Med nummer
project-number-no = Uten nummer
project-copy-to = Kopier til
project-cut = Klipp ut
project-join = Slå sammen
project-joined = { $count } elementer er slått sammen
project-cut-not-removed = Det som ble klippet ut, ble limt inn, men kunne ikke tas bort fra dokumentet det kom fra
project-copy = Kopier
project-paste-under = Lim inn under
project-move-to = Flytt til
project-choose-where = Velg hvor …
project-pick-copy-title = { $count ->
    [one] Kopier «{ $name }» til
   *[other] Kopier { $count } elementer til
}
project-pick-move-title = { $count ->
    [one] Flytt «{ $name }» til
   *[other] Flytt { $count } elementer til
}
project-pick-copy = Kopier hit
project-pick-move = Flytt hit
project-pick-find = Finn et element etter navn
project-pick-none = Ingen elementer har det navnet
project-pick-itself = Et element kan ikke legges i seg selv eller i det som står under det
project-pick-loop = Elementet ville inneholde seg selv
project-tidy-branch = Rydd i denne grenen
project-place-automatically = Plasser automatisk
project-itself-stays = Selve dokumentet blir stående
project-itself-stays-detail = Slett dokumentet fra lista.
project-deleted = { $under ->
    [0] «{ $name }» ble slettet
    [one] «{ $name }» ble slettet, sammen med { $under } element under det
   *[other] «{ $name }» ble slettet, sammen med { $under } elementer under det
}
project-deleted-many = { $count ->
    [one] { $count } element ble slettet
   *[other] { $count } elementer ble slettet
}

project-delete-busy-title = Noen skriver her
# $names: de som er i det som ville bli slettet, som en liste.
project-delete-busy-message = { $names } { $count ->
    [one] arbeider
   *[other] arbeider
} i det som ville bli slettet. Det som skrives der nå, ville gå tapt sammen med det, og kan ikke hentes tilbake.
project-delete-busy-confirm = Slett likevel

## Et element, åpent for skriving, og slik det vises når pekeren hviler på det

project-element = Element
project-name-placeholder = Navn
project-write-here = Skriv her. Skriv @ for å henvise til en kilde.
project-words = { $count } ord
project-read-on = Dobbeltklikk for å lese videre
project-left-out-of-document = Skrives ikke ut

## Panelene ved siden av: referansene og bildene

# De to valgene for referansene: de dokumentet viser til hvor som helst i det, eller alle i biblioteket.
project-references-cited = Sitert
# De to valgene for bildene: de tekstene i dokumentet viser, eller alle i biblioteket.
project-pictures-used = Brukt
# Det andre valget i begge listene.
project-all = Alle
project-nothing-found = Ingenting funnet
project-edit-reference = Rediger referansen …
# Navnet på plusset som åpner menyen for å legge til referanser: en ny, eller fra filer og tekst.
project-add-references = Legg til referanser
project-which-references = Hvilke referanser
project-search-references = Søk i referansene
project-library-empty = Biblioteket ditt er tomt
project-library-empty-hint = Legg til en referanse, eller importer dem du har.
project-no-references = Ingen referanser ennå
project-no-references-hint = Det du viser til mens du skriver, står her. For å vise til en kilde, velg Henvis over teksten, eller skriv @.
project-cited-in-heading = Sitert i
project-not-cited = Ikke sitert i dette dokumentet.
project-references-drag = Dra en referanse inn i en tekst for å henvise til den der, eller til et element for å henvise til den på slutten av teksten.
project-references-foreign = { $count } i dette dokumentet er ikke i biblioteket ditt.
project-open-picture = Åpne …
project-put-into-text = Sett det inn i teksten
project-add-pictures = Legg til bilder fra filer
project-which-pictures = Hvilke bilder
project-search-pictures = Søk i bildene
project-a-picture = Et bilde
project-not-on-computer = Ikke på denne datamaskinen
project-nothing-said = Ingen bildetekst
project-no-pictures = Ingen bilder ennå
project-no-pictures-hint = Bildene i tekstene i dokumentet står her. Alle bildene i biblioteket står under Alle.
project-pictures-drag = Dra et bilde inn i en tekst for å sette det inn der, eller til et element for å sette det inn på slutten av teksten.
project-pictures-absent-project = { $count } i dette dokumentet er ikke på denne datamaskinen.

## Felles for diagrammet og teksten

project-elements = { $count ->
    [one] { $count } element
   *[other] { $count } elementer
}
project-other-here = { $name } er her
project-link-placeholder = Merkelapp
project-link-label = Merkelapp på assosiasjonen
# The menu of an association, in the diagram and in the margin of the text.
project-link-arrow = Pil
project-link-arrow-none = Ingen
# An arrow that points at the element named.
project-link-arrow-to = Til «{ $name }»
project-link-arrow-both = Begge veier
project-link-colour = Farge
project-link-colour-none = Ingen

## En kopi og originalen.
copy-title = Kopien og originalen
copy-from = Kopiert fra «{ $name }»
copy-original-changed = Originalen er endret siden den ble kopiert, eller siden det sist ble sett.
copy-original-same = Originalen er som den var da den ble kopiert.
copy-original-unknown = Om originalen er endret siden den ble kopiert, vites ikke: kopien ble laget før det ble tatt vare på.
copy-original-gone = Originalen finnes ikke lenger.
copy-how-shown = Nedenfor står det bare originalen har, strøket over, og det bare denne kopien har, markert.
copy-alike = Navnene og tekstene er like. De kan være ulike i det som ikke er ord: kildehenvisninger, bilder, merker.
copy-only-original = Bare i originalen
copy-only-copy = Bare i denne kopien
copy-go = Gå til originalen
copy-seen = Behold kopien som den er
copy-take = Ta over originalens navn og tekst
copy-changed-mark = Originalen er endret siden dette ble kopiert
copy-compare = Sammenlign med originalen …
copy-copied-from = Kopiert fra «{ $name }»
copy-copied-from-changed = Kopiert fra «{ $name }», som er endret siden

## Hvor langt skrivingen av et element er kommet, slik den som skriver sier.
status = Status
status-idea = Idé
status-draft = Utkast
status-done = Ferdig
status-none = Ingen status
status-of = { $status } · { $count } ord
status-count-idea = { $count ->
    [one] { $count } idé
   *[other] { $count } idéer
}
status-count-draft = { $count } utkast
status-count-done = { $count } ferdig
status-words-written = { $count } ord skrevet
status-progress = Fremdrift

## The path over each side, and the sides (stage 4 of the list, the path and the window as it was left)
# The chevron at the start of a path, which opens the menu of all projects.
project-all-projects-menu = Alle dokumenter
# The crumb … in a path too long for its cell, whose menu has the crumbs hidden behind it.
project-path-hidden = Mer av stien
project-switch-sides = Bytt side

## Stage 3 of the sides, the panes and the bars (agent "bars")
project-bar-document = Dokument
project-badge-offline = serveren kan ikke nås
project-badge-refused = serveren tar ikke imot de siste endringene

## Export and print from the bar of a side (record 0091)
project-bar-print = Skriv ut …
project-bar-export = Eksporter …
project-bar-print-booklet = Skriv ut som hefte …
project-print-setting = Bryter om sidene …

## Fewer words, stage 2 (agent "chrome"): the clone, which has nothing of its own but its name.

project-clone-other = Klon av et annet element …
# The submenu of a clone, and the mark of a clone in the diagram: the original's name.
project-clone-of = Klon av «{ $name }»
project-clone-choose = Velg et annet element …
project-clone-go = Gå til originalen
project-clone-none = Ikke lenger en klon
# The dialog with the tree of the project, choosing the original of a clone.
project-pick-clone-title = Hvilket element skal klones inn i «{ $name }»?
project-pick-clone = Klon det
project-pick-clone-self = Et element kan ikke være en klon av seg selv
project-add-child = Legg til underelement
project-add-sibling = Legg til element på samme nivå
project-delete-promote = Slett og flytt underelementene opp
project-delete-keep-text = Slett, behold teksten
project-delete-keep-all = Slett, behold teksten og underelementene
project-delete-with = Slett med underelementer

## En fil vist i en side av vinduet (2026-10-26).

project-show-file = Vis filen
# Der et verk har flere filer: ett valg for hver, ved navnet.
project-show-file-named = Vis «{ $name }»
# Over dokumentpanelet mens siden som har fokus, viser en fil: dokumentet er den andre sidens.
project-document-of-other = Dokumentet på den andre siden

# Ett sted for filer (ADR 0070): det listen over alle bildene sier der det ikke er noen.
project-library-no-images = Biblioteket har ingen bilder
project-library-no-images-hint = Legg til bilder fra filer, eller slipp dem på en tekst.

# Fanene åpnet (docs/plans/the-tabs-opened-files-by-their-references-and-a-file-read-in-the-library.md).
project-beside-tabs = Dokumentets faner

# An element that is typeset by itself, with pages of its own.
# In the menu of an element; checked on one that is, where choosing it turns it off, and grey at the top, which always is.
project-make-document = Brekk om herfra
# In the same menu: what is written in a new box on the pages goes in this element, and not in Boxes. Checked where it does.
project-new-texts-here = Nye tekster her
# The sign of such an element, in the path, the list and the diagram.
project-the-document = Brekk om herfra

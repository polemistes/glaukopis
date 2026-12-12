# Visningen Sider: et dokument slik det blir på trykk, lest ved siden av
# diagrammet og teksten. Linja over den, det er å merke seg ved sidene, og det
# som sies når de ikke kan lages.

# Den tredje visningen av et dokument, etter Diagram og Tekst: dokumentet delt i sider.
pages-title = Sider
# En side, slik den beskrives for dem som ikke kan se den.
pages-page = Side { $number }
# Etter feltet med nummeret på siden som vises: «12 av 340».
pages-of = av { $count }
# Feltet med nummeret på siden som vises, der et annet kan skrives.
pages-go-to = Gå til en side
pages-not-made = Sidene kunne ikke lages

## Hvordan sidene vises.

pages-zoom = Forstørrelse
# Størrelsen på sidene mot størrelsen på papir.
pages-percent = { $percent } %
pages-larger = Større sider
pages-smaller = Mindre sider
pages-fit-width = Tilpass bredden
# Så stor en side kan være når hele vises.
pages-whole = Hele siden
# Én side under den andre, mot to ved siden av hverandre som i en åpen bok.
pages-one = Én side
pages-two = To sider

## Det er å merke seg ved sidene: et tegn i linja, med en liste.

pages-trouble = { $count ->
    [one] { $count } merknad
   *[other] { $count } merknader
}
# Filen til et bilde finnes ikke; plassen på siden er grå. Trykkes det på, går det til siden.
pages-picture-gone = Side { $page }: bildet «{ $name }» finnes ikke
pages-picture-gone-nameless = Side { $page }: filen til et bilde finnes ikke
# En boks på en side har mer tekst enn den har plass til. Boksen kalles med navnet den har i utformingen av siden.
pages-too-much = Side { $page }: mer enn det er plass til i «{ $box }»
pages-works-gone = { $count ->
    [one] { $count } verk det vises til, ble ikke funnet, verken i biblioteket eller i dokumentet.
   *[other] { $count } verk det vises til, ble ikke funnet, verken i biblioteket eller i dokumentet.
}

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

## Det som er valgt på en side ved å klikke på det. Over det står en liten linje
## med veien dit utenfra og inn, «Side 3 > Tekst > Avsnitt > Linje», og under
## den hvordan det er: «Størrelse 10,5 pt». Ett ord på hver, eller to.

# Selve linjen, sagt til dem som ikke kan se den.
pages-taken = Det som er valgt på siden
# De tomme kantene på en side. Den indre er ved ryggen, der to sider står mot hverandre.
pages-margin-inner = Indre marg
pages-margin-outer = Ytre marg
pages-margin-left = Venstre marg
pages-margin-right = Høyre marg
pages-margin-top = Toppmarg
pages-margin-foot = Bunnmarg
# Den delen av en side som den løpende teksten står i.
pages-box-text = Tekst
# En annen del av en side med noe i: sidetallet, notene, et bilde.
pages-box = Boks
pages-thing-paragraph = Avsnitt
pages-thing-heading = Overskrift
pages-thing-note = Note
# Teksten ved et bilde som sier hva det er.
pages-thing-caption = Bildetekst
pages-thing-picture = Bilde
pages-thing-formula = Formel
# Noen få ord forfatteren har skrevet, som står i margen ved siden av en linje.
pages-thing-margin = Ord i margen
# En linje i et avsnitt.
pages-line = Linje
pages-word = Ord
# Mellomrommet mellom to ord.
pages-space = Mellomrom

# Skriftfamilien, foran navnet på den: «Skrift Libertinus Serif».
pages-font = Skrift
# Hvor store bokstavene, en side, en boks eller et bilde er.
pages-size = Størrelse
pages-line-spacing = Linjeavstand
# Om en marg, og om mellomrommet mellom to ord.
pages-width = Bredde
# Mellomrommene mellom ordene på en linje, mot det som er best: ett av de tre etter.
pages-spaces = Mellomrom
pages-tight = Trange
pages-normal = Normale
pages-open = Åpne
# Foran det en boks har i seg: «Inneholder Noter». En del forfatteren har laget selv, står der med navnet sitt.
pages-carries = Inneholder
pages-carries-text = Tekst
pages-carries-notes = Noter
# Navnet på elementet som sidene er til, som øverst på den første av dem.
pages-carries-name = Navn
pages-carries-picture = Bilde
pages-carries-number = Sidetall
# Ord som står likt på mange sider, som tittelen på boken øverst.
pages-carries-words = Egne ord
pages-carries-nothing = Ingenting
# $length: et tall slik språket skriver det.
pages-mm = { $length } mm
pages-pt = { $length } pt
pages-mm-both = { $width } × { $height } mm

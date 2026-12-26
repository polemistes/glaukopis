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
pages-larger = Zoom inn
pages-smaller = Zoom ut
pages-fit-width = Tilpass bredden
# Så stor en side kan være når hele vises.
pages-whole = Hele siden
# Én side under den andre, mot to ved siden av hverandre som i en åpen bok.
pages-one = Én side
pages-two = To sider
# En bryter over sidene: en tynn linje vises rundt hver boks på dem, også rundt en som ikke har noe i seg. Bare på skjermen; ingenting av det skrives ut.
pages-borders = Vis kantene til alle bokser

## Sidene i et eget vindu, på en skjerm nummer to for eksempel. Det hører til
## vinduet det ble åpnet fra, og viser dokumentet som står der.

# En knapp over sidene: de vises i et eget vindu, og ikke lenger her.
pages-window = Åpne i nytt vindu
# En knapp i det vinduet: det lukkes, og sidene er igjen der de ble tatt ut, i vinduet det hører til.
pages-window-back = Tilbake til hovedvinduet
# Tittelen på det vinduet, $name navnet på dokumentet.
pages-window-title = Sider · { $name }
pages-window-failed = Sidene kunne ikke vises i et eget vindu

## Det er å merke seg ved sidene: et tegn i linja, med en liste.

pages-trouble = { $count ->
    [one] { $count } merknad
   *[other] { $count } merknader
}
# Filen til et bilde finnes ikke; plassen på siden er grå. Trykkes det på, går det til siden.
pages-picture-gone = Side { $page }: bildet «{ $name }» finnes ikke
pages-picture-gone-nameless = Side { $page }: filen til et bilde finnes ikke
# En boks på en side har mer tekst enn den har plass til. Boksen kalles med det den inneholder, eller ellers med navnet den har i utformingen av siden.
pages-too-much = Side { $page }: mer enn det er plass til i «{ $box }»
# Det samme om en boks uten navn.
pages-too-much-nameless = Side { $page }: mer enn det er plass til i en boks
pages-no-box = Side { $page }: teksten har ingen boks herfra, og resten skrives ikke ut
# En skrift dokumentet er satt i, finnes verken på datamaskinen eller i dokumentet; $instead er skriften sidene har i stedet.
pages-font-gone = Skriften «{ $font }» finnes ikke: { $instead } brukes i stedet
# En skrift mangler noen av bokstavene i teksten. $letters er bokstavene, med mellomrom mellom, $others skriftene de trykkes i.
pages-font-letters = «{ $font }» har ikke { $letters }: de settes i { $others }
# Den som har laget skriften, har sagt i den at den ikke skal gis videre. Filen legges i dokumentet, slik den gjør for andre skrifter, bare der den som skriver, sier det: spurt i en melding og på denne linjen.
pages-font-restricted = Den som har laget «{ $font }», har merket den slik at den ikke skal gis videre. Legges den i dokumentet, får alle som får dokumentet, filen; du kan ha lov til det.
pages-font-restricted-kept = Den som har laget «{ $font }», har merket den slik at den ikke skal gis videre: den er lagt i dokumentet, slik du sa
pages-font-left-out = «{ $font }» er ikke lagt i dokumentet: der skriften ikke er installert, brukes en annen
# $size er i megabyte.
pages-font-large = «{ $font }» er { $size } MB: lagt i dokumentet gjør den dokumentet så mye større
pages-font-server = «{ $font }» er { $size } MB, og { $host } tar ikke imot filer større enn { $most } MB: de andre får den ikke
pages-font-keep = Behold den
pages-font-leave-out = Utelat den
pages-works-gone = { $count ->
    [one] { $count } verk det vises til, ble ikke funnet, verken blant referansene dine eller i dokumentet.
   *[other] { $count } verk det vises til, ble ikke funnet, verken blant referansene dine eller i dokumentet.
}

## Det som er valgt på en side ved å klikke på det. Panelet ved siden av sidene har veien
## inn til det, «Side 3 > Tekstboks > Avsnitt > Linje», og navnet, og under det hvordan det
## er: «Størrelse 10,5 pt». Ett ord hver, eller to.

# Margene ved sidene av en side, der ingen sider står mot hverandre; ellers er de den indre og den ytre.
pages-margin-left = Venstre marg
pages-margin-right = Høyre marg
# Den delen av en side som den løpende teksten står i.
pages-box-text = Tekstboks
pages-box-image = Bildeboks
pages-box-element = Elementboks
# En annen del av en side med noe i: sidetallet, notene, et bilde.
pages-box = Boks
# Two places in two texts that are to stand on the same page, or on two that face each other.
pages-tie = Knytning
# Over sidene, etter at Knytning er trykket for et ord: det neste ordet som trykkes i en annen tekst, knyttes til det.
pages-tie-press = Trykk på et ord i en annen tekst
# Gir opp å knytte ordet, etter at Knytt ble trykket.
pages-tie-give-up = Ikke knytt
# I panelet for en knytning: hvor de to ordene skal stå.
pages-tie-holds = Gjelder
pages-tie-same = På samme side
pages-tie-facing = På motstående sider
# Sagt om en knytning der de to ordene ikke står der den sier, i panelet for den og i listen over det som er justert: den andre teksten har ingen boks på sidene der det ene ordet står, eller en annen knytning ber om noe som ikke kan gjelde samtidig.
pages-tie-unheld = Gjelder ikke
pages-tie-unheld-box = Den andre teksten har ingen boks på disse sidene.
pages-tie-unheld-ties = En annen knytning ber om noe som ikke kan gjelde samtidig.
# De to sidene ordene i en knytning står på, i panelet for den.
pages-pages-two = Sidene { $first } og { $second }
# Det som kan gjøres med en linje: siden slutter etter denne linjen, og teksten fortsetter på neste.
pages-page-ends = Siden slutter her
    .also = sideskift, ny side, neste side
pages-thing-paragraph = Avsnitt
pages-thing-heading = Overskrift
pages-thing-note = Note
pages-thing-picture = Bilde
pages-thing-formula = Ligning
pages-thing-table = Tabell
# Ett av feltene i en tabell, med det som står i det.
pages-cell = Celle
# Hvordan nummeret, navnet og det første avsnittet etter navnet ser ut for alle elementer på et nivå, slik veien kaller dem: $level er det nivået heter, som Kapittel.
pages-level-number = { $level }, nummer
pages-level-name = { $level }, navn
pages-level-after = { $level }, første avsnitt
pages-level-text = { $level }, tekst
pages-all-names = Alle navn
pages-level-entry = { $level }, oppføring i innholdsfortegnelsen
# Noen få ord forfatteren har skrevet, som står i margen ved siden av en linje.
pages-thing-margin = Marginnotat
# Det programmet lager, slik det heter på veien dit: en linje i innholdsfortegnelsen, med et navn og sidetallet;
pages-made-contents = Oppføring i innholdet
# en i figurlisten, og i tabellisten;
pages-made-figure = Figur i listen
pages-made-table = Tabell i listen
# en bok eller en artikkel slik den står i litteraturlisten;
pages-made-work = Verk i litteraturlisten
# og linjene på tittelsiden, og det andre som lages av opplysningene om dokumentet.
pages-made-title = Tittel
pages-made-subtitle = Undertittel
pages-made-authors = Forfattere
pages-made-affiliation = Tilknytning
pages-made-roles = Redaktører og oversettere
pages-made-date = Dato
pages-made-half-title = Smusstittel
pages-made-keywords = Nøkkelord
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
# Ved størrelsen på en tekst som er gjort mindre for å få plass i boksen sin: «Krympet til 62 %».
pages-shrunk = Krympet til
# Hvordan et element er nummerert, ved navnet på det: etter står et eksempel, som «1.1» eller «Kapittel I».
pages-number = Nummer
# Det har ikke noe nummer.
pages-number-none = Uten
# Over nummeret til et navn på sidene, som kan dras løs fra det for å stå i en boks for seg.
pages-number-off = Dra nummeret løs fra navnet
# Det som kan gjøres med nummeret til et element som står i en boks for seg: det står sammen med navnet igjen.
pages-back-to-name = Tilbake til navnet
    .also = nummer, sammen
# Om en side, en boks, et bilde, en tabell, og om mellomrommet mellom to ord.
pages-width = Bredde
# Mellomrommene mellom ordene på en linje, mot det som er best: ett av de tre etter.
pages-spaces = Mellomrom
pages-tight = Trange
pages-normal = Normale
pages-open = Åpne
# Foran det en boks har i seg: «Inneholder Noter». Et element står der med navnet sitt.
pages-carries = Inneholder
pages-carries-text = Tekst
pages-carries-notes = Noter
# Navnet på elementet som sidene er til, som øverst på den første av dem.
pages-carries-name = Navn
pages-carries-number = Sidetall
pages-carries-nothing = Ingenting

## Hva en boks inneholder, valgt i panelet for den: «Inneholder [Nordlyset]»,
## fra en liste over elementene i dokumentet; om navnet skrives ut som
## overskrift; stilen på teksten.

# Om en boks, i listen over hva den kan inneholde: teksten som ikke står i en egen boks, og som da fortsetter i denne.
pages-contains-text = Hovedtekst
# I den samme listen, øverst: det lages et element for boksen, og en går til det for å skrive.
pages-contains-new-text = Ny tekst
# Det samme med et bilde, som en blir spurt om.
pages-contains-new-image = Nytt bilde …
pages-contains-find = Finn et element
pages-contains-none-found = Ikke noe slikt element
# Ved navnet på et element, siden der det har en boks: «s. 4», i listen over dokumenter og i listen til en boks. $page: tallet slik siden har det.
pages-contains-on = s. { $page }
# Det samme der det fortsetter gjennom bokser på flere sider.
pages-contains-from-to = s. { $first }–{ $last }
pages-add-pages = Legg til sider
    .also = gjenta, igjen, hver, flere sider, tekstside
pages-add-pages-off = Av
pages-add-pages-one = Denne siden
pages-add-pages-two = Begge sidene
pages-page-is = Side
    .also = følge, fast, flytte, bli, tekst
pages-page-follows = Følger teksten
pages-page-stays = Alltid denne siden
pages-own-pages = Egne sider
    .also = åpning, første, kapittel, avsnitt
# Utformingen av den første av dem, etter navnet på elementet.
pages-own-first = { $name }, første side
# Blant det som sies om hele dokumentet: elementet som det som skrives i en ny boks, legges i, valgt fra en liste.
pages-new-texts-in = Nye tekster i
    .also = sted, elementer, tre, under, bokser
# Å sette en boks midt på siden sin.
pages-centre = Midtstill på siden
    .also = midten, sentrer, vannrett, loddrett, juster
pages-centre-across = Vannrett
pages-centre-down = Loddrett
pages-waits-image = Dra et bilde hit
pages-waits-element = Dra et element hit
pages-style-new = Ny stil …
pages-style-new-name = Navnet på den nye stilen
pages-style-of-type = Stiler fra dokumenttypen
pages-style-sign = { $style }, nummer
pages-style-bullet = { $style }, punkt
pages-style-after = { $style } etter { $after }
pages-style-depth = { $style }, nivå { $depth }
pages-style-lead = Første ord
pages-style-endnote = Sluttnote
pages-style-notes-title = Overskrift over notene
pages-style-notes-name = Overskrift blant notene
pages-style-line-number = Linjenummer
pages-style-running = Topp- og bunntekst
pages-style-continued = Fortsettelse
pages-style-note-call = Notenummer i teksten
pages-style-todo-done = Gjøremål, ferdig
pages-style-refmark = Tall i linjen

# $length: et tall slik språket skriver det.
pages-mm = { $length } mm
pages-pt = { $length } pt
pages-mm-both = { $width } × { $height } mm

## Å justere det som er valgt. Etter det som justeres og hvordan det er nå, står
## to knapper, en minus og en pluss med et ord hver, som ber om litt mindre
## eller litt mer: «Størrelse 10,5 pt  - Mindre  + Større».

# Om bokstaver, om et bilde, og om mellomrommet mellom to ord.
pages-smaller-it = Mindre
pages-larger-it = Større
# Om mellomrommene mellom ordene på en linje, og om hvor langt det er mellom linjene.
pages-tighter = Trangere
pages-looser = Løsere

# En knapp med en nål: det som justeres, blir som det er, hva som enn ellers
# endres rundt det. Trykket sier den at det er slik, og trykkes den igjen, er det ikke det.
pages-fix = Fest
pages-fixed = Festet
# En liten knapp med en pil tilbake: tar bort det som ble sagt her for hånd, så
# det igjen er slik dokumentet har det.
pages-let-go = Tilbakestill

## En knapp ved ord som leder et sted, som «Figur 2» eller en linje i innholdet.
## Der de leder til en adresse på nettet, sier knappen den.

pages-go-to-page = Gå til side { $number }
# Det samme, der det er på siden en er på.
pages-go-there = Gå dit

## Det som er tatt av en side, dratt: en boks til et annet sted eller en annen
## størrelse, et bilde ut av teksten sin til en plass for seg selv, og hvor
## nær tekst kan komme.

# Ved en boks mens den dras til et annet sted: hvor langt dens venstre side er
# fra venstre marg, og dens topp fra toppmargen. $across og $down er lengder,
# som «12 mm».
pages-moving-place = { $across } fra venstre, { $down } fra toppen
pages-position = Posisjon
    .also = flytte, plass, anker, fast, nederst
pages-position-line = I linjen
pages-position-top = Øverst
pages-position-foot = Nederst
pages-position-free = Fri
pages-page-of = På siden til
pages-text-before = Teksten før
pages-text-after = Teksten etter
# Teksten går rundt det; der det har en egen form, rundt den eller rundt et rektangel.
pages-text-round = Rundt den
# Om en boks: teksten i en annen boks trykkes over den, eller den skjuler den teksten.
pages-text-over = Trykkes over den
pages-text-under = Skjules av den

## Hvor en justering gjelder: en meny etter en strek, vist med navnet på det som er valgt.

# Ved dette avsnittet, denne linjen, dette ordet, mellomrommet, bildet, tabellen eller kolonnen, og ikke noe annet sted.
pages-only-here = Bare her
pages-only-this-page = Denne siden
# Om en boks: på denne siden og på alle som er som den etter den.
pages-from-here-on = Herfra og videre
# I et element og alt som står i det, $name: «I Tidevannet».
pages-in = I «{ $name }»
# Om et avsnitt, en overskrift, en linje, et ord, et bilde eller en tabell: for alle av samme slag i dokumentet.
pages-everywhere = Alle steder som dette
pages-all-images = Alle bilder
pages-all-tables = Alle tabeller
pages-all-formulas = Alle ligninger
pages-all-pages = Alle sider
# Der dokumentet har sider av flere utforminger: alle med samme utforming som denne.
pages-every-page = Alle sider som denne
# Om en celle i en tabell: for raden, eller kolonnen, den står i.
pages-row-of-it = Raden
pages-column-of-it = Kolonnen
# Det som sies om dokumentet selv.
pages-whole-document = Hele dokumentet
# Knappen til menyen, sagt til dem som ikke kan se den; $place er en av dem over.
pages-holds = Gjelder for: { $place }

## En annen dokumenttype velges, og det som er justert for hele dokumentet, går
## tapt. Forfatteren spørres først, og får vite hva det var.

pages-type-title = Velge { $name }?
# Foran en liste over det som er justert, en linje for hver ting, som i pages-changed.
pages-type-goes = Det du har justert for hele dokumentet, forsvinner med dokumenttypen du går fra:
# I den listen, en linje for hvert av skribentens egne valg i dokumentet.
pages-type-goes-choice = Valget { $name }
# Etter listen. Angre er Ctrl+Z.
pages-type-stays = Det du har justert i ett element eller på ett sted, blir.
# Foran en liste, en linje for hvert element, over det som ikke gjør noe når en annen type er valgt: det ble justert ved noe som bare den gamle typen har.
pages-type-idle = Det du har justert i disse elementene, blir stående, men gjør ingenting i dokumenttypen du velger:
# Et element og det som ble justert i det: «Tidevannet: Overskrift: Størrelse».
pages-type-idle-in = { $name }: { $what }
pages-type-idle-set-as = satt som { $part }
pages-type-rest-stays = Resten av det du har justert i ett element eller på ett sted, blir stående.
pages-type-choose = Velg
# En ting og det som er justert ved den, $what en liste: «Avsnitt: Størrelse, Linjeavstand».
pages-changed = { $of }: { $what }
# Sist i en slik liste.
pages-changed-others = Andre endringer

## Legg til, til slutt i linjen over sidene: en meny med det som kan tegnes på en side.

pages-add = Legg til
pages-add-box = Tekstboks
pages-add-picture = Bilde
# En linje tegnet på en side, liggende eller stående.
pages-add-line = Linje
# En boks med bakgrunn, firkantet til å begynne med, som kan gjøres rund eller få en annen form.
pages-add-shape = Form
# En boks som venter på et bilde, eller på et element, som dras inn i den; den skriver ikke ut noe før det.
pages-add-image-frame = Bildeboks
pages-add-element-frame = Elementboks
pages-add-page = Side
# Tittelen på dialogen der bildet som skal tegnes på en side, velges.
pages-add-picture-choose = Velg et bilde
# Et bilde ble tegnet på en side som ikke har noe av teksten i dokumentet å sette det inn i.
pages-add-no-text = Det er ingen tekst på denne siden å sette bildet inn i.

## Boksene som en tekst går gjennom.

# Av boksene som teksten til et element går gjennom, den som er valgt: «Boks 2 av 3». Trykket sies rekkefølgen til boksene på nytt.
pages-box-of = Boks { $number } av { $count }
# På knappen ved siden av: boksene trykkes på i den rekkefølgen teksten skal gå gjennom dem.
pages-order = Rekkefølge
# Ved siden av «Boks 2 av 3»: velger boksen før den i den rekkefølgen teksten går, eller den etter.
pages-box-previous = Forrige
pages-box-next = Neste
# En bryter: en linje vises over sidene fra hver av disse boksene til den neste.
pages-between = Linje mellom boksene
# Over sidene, etter at Fortsett i en annen boks er trykket: boksen ventes på.
pages-go-on-press = Trykk på en boks, eller tegn en ny

## On which of its pages a box is that comes on many.

# Brytere: ingen side før denne har boksen; og ingen side etter den.
pages-begins-here = Begynner her
    .also = første, start, fra denne siden
pages-ends-here = Slutter her
    .also = siste, stopp, til denne siden
# Hvordan hver av dem står blant det som er justert for hånd på en side. Boksen er ikke på den siden og de etter den, eller ikke på den siden alene.
pages-told-stops-here = Ikke herfra og videre
pages-told-out-here = Ikke på denne siden
# Om en boks som er tatt ut av en side, i listen over det som ligger på den: har den der igjen.
pages-put-back = Sett tilbake
# Hvor en justering av en boks gjelder: i alle bokser som inneholder elementet $name.
pages-all-boxes-of = Alle bokser med «{ $name }»
# Mens rekkefølgen til boksene sies på nytt: hva en gjør, ved å trykke på dem etter hverandre.
pages-order-press = Trykk på boksene i rekkefølge
# Tar bort rekkefølgen som er sagt for hånd: teksten går gjennom sidene i deres rekkefølge, og på en side gjennom boksene slik de står.
pages-order-pages = Sidenes rekkefølge

## Two texts kept in step all through: chosen in the bar of a box of either, by three ways, each of which says first what it found.

# The button in the bar of a box, where its text is in step with no other; and over the list of the texts it can be in step with.
pages-in-step = I takt med
# The same, where its text is in step with another: $name is that one. Also how this is told of a page among what was adjusted.
pages-in-step-with = I takt med { $name }
# Over the ways two texts are kept in step: "The speech and The translation".
pages-in-step-pair = { $one } og { $other }
# Leads back from the ways of two texts to the list of the texts.
pages-in-step-back = Andre tekster
# There is no other text in the document that this one can be kept in step with.
pages-in-step-none = Ingen annen tekst har en boks.
# The first way: the two texts stand on the same pages where they have the same inline number.
pages-in-step-numbers = Der begge har samme tall i linjen
# The second way: the first paragraph of one with the first of the other, and so on.
pages-in-step-paragraphs = Avsnitt for avsnitt
# The third way: between the ties there are, each text comes as great a part of its way as the other.
pages-in-step-evenly = Jevnt mellom knytningene
# What the first way found: how many inline numbers both texts have.
pages-in-step-found-numbers = { $count ->
    [0] Ingen tall i linjen i begge
    [one] Ett tall i linjen i begge
   *[other] { $count } tall i linjen i begge
  }
# What the second way found: how many paragraphs the text of the box has, and how many the other: "73 paragraphs and 39".
pages-in-step-found-paragraphs = { $one ->
    [one] Ett avsnitt
   *[other] { $one } avsnitt
  } og { $other }
# What the third way found: how many ties were made by hand between the two texts.
pages-in-step-found-by-hand = { $count ->
    [0] Ingen knytninger gjort for hånd
    [one] Én knytning gjort for hånd
   *[other] { $count } knytninger gjort for hånd
  }
# The ways in a few words, where it is told how two texts are in step: "same inline numbers, paragraph by paragraph".
pages-in-step-short-numbers = samme tall i linjen
pages-in-step-short-paragraphs = avsnitt for avsnitt
pages-in-step-short-evenly = jevnt mellom knytningene
# Told of a page among what was adjusted: the text whose box comes first there, and the ways it is in step by.
pages-in-step-told = { $name }: { $ways }

## Alle sidene i et dokument, små, valgt der zoomen velges: funnet, lagt til, tatt bort og flyttet.

# I menyen til zoomen, og på knappen dens mens de vises.
pages-all = Alle sider
# I samme meny, og på knappen dens mens de vises: hver dokumenttype, hver som en side av dokumentet satt i den.
pages-types = Dokumenttyper
# Feltet over listen over sidene: det som skrives, er nummeret på en side, eller ord i teksten den står på.
pages-all-find = Side eller tekst
# Der ord ble funnet, det en har gått til blant dem: «2 av 9».
pages-all-found = { $at } av { $count }
pages-all-not-found = Ikke funnet
# Over sidene i dokumentet som er lagt ut for hånd, én etter én.
pages-all-laid = Lagt for hånd
# Over sidene etter dem som er lagt for hånd, der det som ennå ikke har noen boks, står som vanlig tekst.
pages-all-rest = Ikke plassert ennå
# Ved siden av «Lagt for hånd»: hvilke sider det er.
pages-all-page = side { $page }
pages-all-from-to = sidene { $first } til { $last }
# Over sidene: alle, bare dem der noe er justert for hånd, eller dem med noe å se på, som det som ikke lenger får plass.
pages-all-all = Alle
pages-all-adjusted = Justert for hånd
pages-all-look = Å sjekke
pages-all-none-adjusted = Ingen side er justert for hånd.
pages-all-none-look = Det er ingenting å se på.
# De tre prikkene ved en side, som åpner menyen dens.
pages-all-menu = Mer
# Siden vises med det som er sagt om utformingen dens, og andre utforminger for den.
pages-all-design = Utforming …

## Utformingen av en side som er tatt, i linjen ved den: trykket vises utformingene i dokumentet som små sider å velge blant.

# Det en side er laget etter: boksene, hvor de står og hvordan de ser ut.
pages-design = Utforming
# En side som har en utforming som er bare dens egen, lagt for hånd, og ikke en av dem dokumentet har.
pages-design-own = Egendefinert
# Den siste av de små sidene: en utforming i dokumentet laget av siden slik den er.
pages-design-new = Ny utforming
# De små sidene, sagt til dem som ikke ser dem.
pages-design-all = Utforminger
# Hvor utformingen som velges gjelder, sagt til dem som ikke ser det.
pages-design-holds = Gjelder for
# Hvor utformingen som velges gjelder: for den første siden i hvert element på et nivå eller av en annen del, $division ved det dokumentet kaller det, «kapittel». «hvert» for et intetkjønnsord.
pages-design-first-of-every = Første side i { $division ->
        [kapittel] hvert
        [avsnitt] hvert
        [stykke] hvert
        [dikt] hvert
        [brev] hvert
        [bilag] hvert
        [vedlegg] hvert
        [innlegg] hvert
        [nummer] hvert
        [hefte] hvert
        [bind] hvert
       *[other] hver
    } { $division }
# Over feltet der den som skriver gir navn til en utforming laget av siden.
pages-design-of-page = Navn på utformingen
pages-design-make = Lag utformingen
# I en boks på en side som venter på å få vite hva den skal inneholde; trykket velges det.
pages-design-choose-element = Velg et element

## Hva som sies om en side: hva som er justert for hånd på den, en boks som er full, og hva som ikke lenger passer.

# Hva en justering ble gjort på, der den ble sagt om en hel side.
pages-told-page = Side
# En justering i listen over dem på en side: hva den ble gjort på, og ordene som står der. «Linje: «likely that he may fall in love…»»
pages-told-of = { $what }: «{ $words }»
# Om en boks i listen: den ble tegnet på denne siden for hånd.
pages-told-drawn = Tegnet på denne siden
# Om et bilde som er plassert på en side for hånd, i listen over det som er justert på den.
pages-told-placed = Plassert på denne siden
# Hva som ble sagt i en justering: en innstilling ble bedt om å være mer, eller mindre, enn designet har den.
pages-told-more = { $setting }: mer
pages-told-less = { $setting }: mindre
# Hva som ble sagt om et mellomrom: bredden ble festet. $value er en lengde, «1,9 pt».
pages-told-fixed = Festet til { $value }
# Hva som ble sagt i en justering: en innstilling og hva den ble satt til.
pages-told-set = { $setting }: { $value }
# Overskriften til listen over det som er justert for hånd på en side, eller i hele dokumentet.
pages-told-adjusted = Justert for hånd
# Overskriften til de justeringene av elementene på en side som ikke gjør noe nå, fordi linjen de ble bedt om for har andre ord eller en annen bredde.
pages-told-asleep = Ikke i bruk nå
# Hvorfor en ikke gjør noe nå.
pages-told-asleep-words = Ordene er endret siden.
pages-told-asleep-font = Skriften er endret siden.
pages-told-asleep-size = Skriftstørrelsen er endret siden.
pages-told-asleep-width = Linjen har en annen bredde nå.
# Under listen for en side: hvor mange justeringer for hånd som virker på sidene i hele dokumentet, og på hvor mange sider. Trykket vises alle, side for side.
pages-told-whole = Hele dokumentet: { $count } på { $pages ->
    [one] én side
   *[other] { $pages } sider
}
# Tilbake fra hele dokumentet til listen for siden som er valgt.
pages-told-this-page = Denne siden
# Ved en boks som har mer å bære enn den har plass til. $name er elementet den inneholder.
pages-told-full-lines = Denne boksen er full. { $count ->
    [one] Én linje av «{ $name }» er til overs og skrives ikke ut.
   *[other] { $count } linjer av «{ $name }» er til overs og skrives ikke ut.
}
pages-told-full-lines-plain = Denne boksen er full. { $count ->
    [one] Én linje er til overs og skrives ikke ut.
   *[other] { $count } linjer er til overs og skrives ikke ut.
}
pages-told-full-others = Denne boksen er full: { $count ->
    [one] et bilde eller en tabell i den har ikke plass og skrives ikke ut.
   *[other] { $count } bilder eller tabeller i den har ikke plass og skrives ikke ut.
}
pages-told-full-wide = Denne boksen er full: et ord i den er bredere enn linjen sin.
pages-told-full = Denne boksen er full.
pages-told-no-box = Teksten har ingen boks herfra. Resten skrives ikke ut.
# Om boksen som er valgt, hvor mye av teksten i den som ikke har plass og ikke skrives ut.
pages-left-over = { $count ->
    [one] 1 linje til overs
   *[other] { $count } linjer til overs
}
pages-left-over-others = { $count ->
    [one] 1 bilde eller tabell til overs
   *[other] { $count } bilder eller tabeller til overs
}
# Måtene å bøte på en boks som er full, der det som er i den, ikke kan fortsette i en annen.
pages-told-larger = Gjør boksen større
pages-told-smaller-text = Gjør teksten mindre
# Lar det som er sagt være som det er: ordene går, og merket blir.
pages-told-leave = Avvis
# Ved en overskrift som noe justert for hånd har latt stå alene nederst på en side.
pages-told-heading = Overskriften «{ $name }» står nå alene, med teksten sin på neste side.
# Det samme, om et avsnitt som skal stå sammen med det neste og ikke er en overskrift.
pages-told-with-next = Dette skal stå sammen med det som følger, og står nå alene, med det på neste side.
pages-told-foot = For få linjer av dette avsnittet står nederst på siden, resten på den neste.
pages-told-head = For få linjer av dette avsnittet står øverst på siden, resten på siden før.
pages-told-divided = Dette avsnittet skal holdes samlet, og er nå delt mellom to sider.
pages-told-later = Et bilde eller en tabell som er skrevet her, hadde ikke plass, og står på en senere side.
# Om en side som slutter før noe som begynner en ny side, med færre linjer enn som kan stå alene der.
pages-told-end = For få linjer står alene på denne siden, den siste før en ny side.
# Om noe av den løpende teksten som ikke har plass på noen side og står nedenfor bunnen av den likevel; $what: table (tabell), picture (bilde), formula (formel) eller text (tekst).
pages-told-past = { $what ->
    [table] Denne tabellen
    [picture] Dette bildet
    [formula] Denne ligningen
   *[text] Denne teksten
} har ikke plass på noen side, og står nedenfor bunnen av siden.
# Om en tabell som er snudd på siden, der hodet og den første raden er høyere enn siden er bred.
pages-told-past-turned = Hodet og den første raden i denne tabellen, som er snudd på siden, er høyere enn siden er bred, og står utenfor siden.
# Om en ligning som er bredere enn boksen den står i, og ikke skal gjøres mindre.
pages-told-past-wide = Denne ligningen er bredere enn boksen sin, og står utenfor siden av den.
# Måtene å bøte på det som ikke lenger passer.
pages-told-heading-too = Flytt overskriften også
pages-told-line-too = Flytt linjen også
pages-told-all-next = Flytt alt til neste side
pages-told-picture-lower = Gjør bildet lavere
pages-told-picture-smaller = Gjør bildet mindre

## Behold sidene, en bryter ytterst i linja over sidene: der hver side begynner,
## holdes som det er, og det som endres senere, tas igjen like ved, ved å sette
## et avsnitt en linje kortere eller lengre der det ikke ser verre ut av det. Der
## det ikke går, flytter sidene etter seg. Mens sidene beholdes, sier en liste
## ved siden av dem hva som ble gjort.

pages-keep = Behold sideskift
# Tittelen på den lista.
pages-kept-since = Siden sidene ble beholdt
# Ordene i et avsnitt på en side ble satt litt tettere, så det har én linje mindre og siden slutter der den gjorde.
pages-kept-closer = Side { $page }: et avsnitt satt ørlite tettere, én linje mindre
# Det samme, litt lenger fra hverandre, så det har én linje mer.
pages-kept-wider = Side { $page }: et avsnitt satt ørlite løsere, én linje mer
# De samme to, gjort for at en linje eller to på slutten av et kapittel, eller av noe annet som slutter før en ny side, ikke blir stående alene øverst på neste side.
pages-kept-closer-end = Side { $page }: et avsnitt satt ørlite tettere, én linje mindre, så ingen siste side har for få linjer
pages-kept-wider-end = Side { $page }: et avsnitt satt ørlite løsere, én linje mer, så ingen siste side har for få linjer
# De samme to, gjort for at teksten på to motstående sider skal slutte i samme høyde.
pages-kept-closer-even = Side { $page }: et avsnitt satt ørlite tettere, én linje mindre, så de motstående sidene slutter i samme høyde
pages-kept-wider-even = Side { $page }: et avsnitt satt ørlite løsere, én linje mer, så de motstående sidene slutter i samme høyde
# Sidene kunne ikke holdes der de var: nå begynner de et annet sted i teksten.
pages-kept-moved = Sidene { $first } til { $last } har flyttet seg
pages-kept-moved-one = Side { $page } har flyttet seg
pages-kept-still = Ingen side har flyttet seg

## Sidetall, sagt ved nummeret på en side og fra et element (skisse 32 og 32a).
pages-numbers = Sidetall
# I menyen til et element.
pages-numbers-of = Sidetall …
# Over det som sies fra et element.
pages-numbers-from-element = Sidetall fra «{ $name }»
pages-numbers-shown = Vises
pages-numbers-counted = Telles
# Nummeret på siden som er valgt.
pages-numbers-this-page = Denne siden er
# Om et element.
pages-numbers-first-page = Første side er
# Hvordan tallene skrives: 1, 2, 3 eller i, ii, iii, eller et eget eksempel.
pages-numbers-written = Format
pages-numbers-own = Eget …
pages-numbers-holds = Gjelder for
pages-numbers-hold-page = Denne siden
pages-numbers-hold-on = Herfra og videre
pages-numbers-hold-in = I «{ $name }»
# Hvert element på et nivå eller en annen del, ved det skribenten kaller det, slik det skrives der: «Hvert Kapittel». «Hvert» for et intetkjønnsord.
pages-numbers-hold-every = { $part ->
        [kapittel] Hvert
        [Kapittel] Hvert
        [avsnitt] Hvert
        [Avsnitt] Hvert
        [stykke] Hvert
        [Stykke] Hvert
        [dikt] Hvert
        [Dikt] Hvert
        [brev] Hvert
        [Brev] Hvert
        [bilag] Hvert
        [Bilag] Hvert
        [vedlegg] Hvert
        [Vedlegg] Hvert
        [innlegg] Hvert
        [Innlegg] Hvert
        [nummer] Hvert
        [Nummer] Hvert
        [hefte] Hvert
        [Hefte] Hvert
        [bind] Hvert
        [Bind] Hvert
       *[other] Hver
    } { $part }
pages-numbers-hold-levels = Fra der nivåene begynner
pages-numbers-hold-all = Alle sider
pages-numbers-in-document = I dette dokumentet
# Et sted i listen over det som er sagt: en side ved nummeret sitt.
pages-numbers-page = Side { $page }
pages-numbers-not-shown = vises ikke
pages-numbers-not-counted = telles ikke
pages-numbers-from = fra { $from }
# Tallene et sted gir, og fra hvilket: «1, 2, 3, fra 1».
pages-numbers-shows-from = { $shows }, fra { $from }

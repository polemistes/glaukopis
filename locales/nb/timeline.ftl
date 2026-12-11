# Tidslinjer: når elementer er, og et kart sett langs en tidsakse.

timeline-title = Tidslinje
timeline-view = Tidslinjen
timeline-settings = Tidslinjen
timeline-axis = Akse
timeline-axis-dates = Datoer
timeline-axis-units = Egne enheter
timeline-dates-hint = År, med f.Kr. der det trengs: 431 f.Kr., ca. 480 f.Kr., mai 1453, 1453-05-29, 5. århundre f.Kr.
timeline-unit = Hva en enhet heter
timeline-unit-placeholder = år, dag, syklus …
timeline-units-hint = Tider er tall av enheten: År 12, Dag 3, eller bare 12. De kan være negative.
timeline-lanes = Baner
timeline-lanes-given = Hvert barn av elementet du står i, er en bane, til du velger. En bane rommer det som er plassert i grenen; dens egen plassering, om den har en, er banens spenn.
timeline-lanes-chosen = Banene du valgte, i tekstens rekkefølge.
timeline-lanes-reset = Hvert barn av elementet du står i igjen
timeline-one-lane = Én bane
timeline-each-child = { $count ->
    [one] Barnet en bane
   *[other] Hvert av { $count } barn en bane
}
timeline-no-branches = Elementet du står i, har ingenting under seg ennå.
timeline-lanes-by-kind = Baner etter del
timeline-lanes-by-kind-hint = Hvert element som er den samme delen, en egen bane: hver person, hvert sted.
timeline-each-of-kind = Hver en bane
timeline-chronology = Legg en kronologi til kartet
timeline-chronology-hint = Et element med en tabell over alt som er plassert, i tidens rekkefølge, til å skrive på og trykke
timeline-chronology-title = Kronologi
timeline-chronology-when = Når
timeline-chronology-what = Hva
timeline-chronology-made = En kronologi ble lagt til kartet
timeline-elsewhere = Ellers i kartet
timeline-elsewhere-chosen = Banene er valgt: det som ikke står i noen av dem, står her. Trykk for å velge banene på nytt.
timeline-ordered = I rekkefølge, uten datoer
timeline-unplaced = { $count ->
    [one] Ett element kunne ikke plasseres:
   *[other] { $count } elementer kunne ikke plasseres:
}
timeline-contradiction = kan ikke være der det sier det er
timeline-moving = Flytt ved å dra
timeline-moving-hint = Dra et element langs aksen, eller kanten av et spenn, for å endre tiden; av, så ingenting flyttes ved et uhell
timeline-without = Elementer uten tid
timeline-waiting-hint = Sier ennå ikke når det er: trykk på det for å si når, eller dra det langs banen for å plassere det
timeline-unknown = viser til noe som ikke er plassert, eller til en tid som ikke kan leses

when-clear = Si det ikke lenger
when-kind = På et tidspunkt, eller over et spenn
when-point = På et tidspunkt
when-span = Over et spenn
when-when = Når
when-start = Fra
when-end = Til
when-at = På en tid
when-after = Etter et element
when-before = Før et element
when-between = Mellom to elementer
when-during = Under et element
when-time = Tid
when-time-placeholder = 431 f.Kr., mai 1453, ca. 480 …
when-unit-placeholder = År 12, Dag 3, 12 …
when-unread = Dette kan ikke leses som en tid.
when-after-what = Etter
when-before-what = Før
when-during-what = Under
when-choose = Velg et element …
when-approx = Omtrent
when-margin = Pluss eller minus
when-margin-placeholder = 5 år, 3 måneder, 10 dager …
when-margin-unit-placeholder = 5 …
when-margin-unread = Dette kan ikke leses som en tidslengde.
when-hint-dates = År, datoer, måneder, århundrer og tiår leses, med f.Kr. der det trengs. Et år står for hele året.
when-hint-units = Tider er tall av tidslinjens enhet, satt under banene. «År 12» og «12» er det samme.
when-bc = f.Kr.
when-month-of = { $year }, måned { $month }
when-said-after-name = etter { $name }
when-said-before-name = før { $name }
when-said-during-name = under { $name }
when-said-to = til
when-said-approx = ca.

## Fewer words, stage 2 (agent "chrome"): the words of the menus.

when-stamp = Tidsstempel …
# The title of the dialog that says when an element is.
when-stamp-title = Tidsstempel
timeline-empty-stamp = Ingenting har tidsstempel ennå. Velg «Tidsstempel …» i menyen til et element.

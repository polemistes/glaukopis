# Timelines: when elements are, and a document seen along an axis of time.

timeline-title = Tidslinje
timeline-view = Tidslinjen
timeline-settings = Tidslinjen
timeline-axis = Akse
timeline-axis-dates = Datoer
timeline-axis-units = Egne enheter
timeline-dates-hint = År, med f.Kr. der det trengs: 431 f.Kr., ca. 480 f.Kr., mai 1453, 1453-05-29, 5. århundre f.Kr.
timeline-unit = Enhetsnavn
timeline-units-hint = Tider skrives med enheten og et tall: År 12, Dag 3, eller bare 12. Tallet kan være negativt.
timeline-lanes = Baner
timeline-lanes-given = Hvert barn av elementet du står i, er en bane, til du velger. En bane rommer det som er plassert i grenen; har elementet selv et tidsrom, er det banens tidsrom.
timeline-lanes-chosen = Banene du valgte, i tekstens rekkefølge.
timeline-lanes-reset = Hvert barn av elementet du står i, på nytt
timeline-one-lane = Én bane
timeline-each-child = { $count ->
    [one] Barnet en bane
   *[other] Hvert av { $count } barn en bane
}
timeline-no-branches = Elementet du står i, har ingenting under seg ennå.
timeline-lanes-by-kind = Baner etter merkelapp
timeline-lanes-by-kind-hint = Hvert element som har den samme merkelappen, en egen bane: hver person, hvert sted.
timeline-each-of-kind = Hver en bane
timeline-chronology = Legg til en kronologi i dokumentet
timeline-chronology-title = Kronologi
timeline-chronology-when = Når
timeline-chronology-what = Hva
timeline-chronology-made = En kronologi ble lagt til i dokumentet
timeline-elsewhere = Ellers i dokumentet
timeline-elsewhere-chosen = Banene er valgt: det som ikke står i noen av dem, står her. Trykk for å velge banene på nytt.
timeline-ordered = I rekkefølge, uten datoer
timeline-unplaced = { $count ->
    [one] Ett element kunne ikke plasseres:
   *[other] { $count } elementer kunne ikke plasseres:
}
timeline-contradiction = kan ikke være der det sier det er
# Dragging what is placed, and placing what is not.
timeline-moving = Flytt ved å dra
timeline-without = Elementer uten tid
timeline-waiting-hint = Uten tidsstempel
timeline-unknown = viser til noe som ikke er plassert, eller til en tid som ikke kan leses

## Saying when an element is
when-clear = Fjern tidsstempel
when-kind = På et tidspunkt, eller over et tidsrom
when-point = På et tidspunkt
when-span = Over et tidsrom
when-when = Når
when-start = Fra
when-end = Til
when-at = På en tid
when-after = Etter et element
when-before = Før et element
when-between = Mellom to elementer
when-during = Under et element
when-time = Tid
when-unread = Dette kan ikke leses som en tid.
when-after-what = Etter
when-before-what = Før
when-during-what = Under
when-choose = Velg et element …
when-approx = Omtrent
# A margin either side of a written time, drawn fading away both ways from it.
when-margin = Pluss eller minus
when-margin-unread = Dette kan ikke leses som en tidslengde.
when-hint-dates = År, datoer, måneder, århundrer og tiår leses, med f.Kr. der det trengs. Et år står for hele året.
when-hint-units = Tider skrives med tidslinjens enhet, som er valgt under banene, og et tall. «År 12» og «12» er det samme.
when-bc = f.Kr.
# $month: 1 to 12; $year: as written.
when-month-of = { $year }, måned { $month }
# How a placement is said beside the element: "after the quarrel, before the embassy";
# $name is the name of the element it is placed by.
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

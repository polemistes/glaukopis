# Timelines: when elements are, and a document seen along an axis of time.

timeline-title = Tijdlijn
timeline-view = De tijdlijn
timeline-settings = De tijdlijn
timeline-axis = As
timeline-axis-dates = Datums
timeline-axis-units = Eigen eenheden
timeline-dates-hint = Jaren, met BC waar nodig: 431 BC, c. 480 BCE, May 1453, 1453-05-29, 5th century BC.
timeline-unit = Naam van de eenheid
timeline-units-hint = Tijden zijn aantallen van de eenheid: Jaar 12, Dag 3, of gewoon 12. Ze mogen negatief zijn.
timeline-lanes = Banen
timeline-lanes-given = Elk onderliggend element van het element in beeld is een baan, tot je kiest. Een baan bevat wat in de tak ervan is geplaatst; de eigen plaatsing van dat element, als het er een heeft, is de periode van de baan.
timeline-lanes-chosen = De banen die je hebt gekozen, in de volgorde van de tekst.
timeline-lanes-reset = Weer elk onderliggend element van het element in beeld
timeline-one-lane = Eén baan
timeline-each-child = { $count ->
    [one] Zijn kind een baan
   *[other] Elk van { $count } kinderen een baan
}
timeline-no-branches = Het element in beeld heeft nog niets onder zich.
timeline-lanes-by-kind = Banen per label
timeline-lanes-by-kind-hint = Elk element met hetzelfde label een eigen baan: elk personage, elke plaats.
timeline-each-of-kind = Elk een baan
timeline-chronology = Een chronologie aan het document toevoegen
timeline-chronology-title = Chronologie
timeline-chronology-when = Wanneer
timeline-chronology-what = Wat
timeline-chronology-made = Er is een chronologie aan het document toegevoegd
timeline-elsewhere = Elders in het document
timeline-elsewhere-chosen = De banen zijn gekozen: wat in geen ervan staat, staat hier. Druk om de banen opnieuw te kiezen.
timeline-ordered = Op volgorde, zonder datums
timeline-unplaced = { $count ->
    [one] Eén element kon niet worden geplaatst:
   *[other] { $count } elementen konden niet worden geplaatst:
}
timeline-contradiction = kan niet zijn waar het zegt dat het is
# Dragging what is placed, and placing what is not.
timeline-moving = Verplaatsen door te slepen
timeline-without = Elementen zonder tijd
timeline-waiting-hint = Geen tijdstempel
timeline-unknown = verwijst naar wat niet is geplaatst, of naar een tijd die niet kan worden gelezen

## Saying when an element is
when-clear = Tijdstempel verwijderen
when-kind = Op een punt, of over een periode
when-point = Op een punt
when-span = Over een periode
when-when = Wanneer
when-start = Van
when-end = Tot
when-at = Op een tijd
when-after = Na een element
when-before = Voor een element
when-between = Tussen twee elementen
when-during = Tijdens een element
when-time = Tijd
when-unread = Dit kan niet als tijd worden gelezen.
when-after-what = Na
when-before-what = Voor
when-during-what = Tijdens
when-choose = Kies een element…
when-approx = Ongeveer
# A margin either side of a written time, drawn fading away both ways from it.
when-margin = Plus of min
when-margin-unread = Dit kan niet als tijdsduur worden gelezen.
when-hint-dates = Jaren, datums, maanden, eeuwen en decennia worden gelezen, met BC of BCE waar nodig. Een jaar staat voor het hele jaar.
when-hint-units = Tijden zijn aantallen van de eenheid van de tijdlijn, ingesteld onder de banen. ‘Jaar 12’ en ‘12’ zijn hetzelfde.
when-bc = v.Chr.
# $month: 1 to 12; $year: as written.
when-month-of = { $year }, maand { $month }
# How a placement is said beside the element: "after the quarrel, before the embassy";
# $name is the name of the element it is placed by.
when-said-after-name = na { $name }
when-said-before-name = voor { $name }
when-said-during-name = tijdens { $name }
when-said-to = tot
when-said-approx = ca.

## Fewer words, stage 2 (agent "chrome"): the words of the menus.

when-stamp = Tijdstempel…
# The title of the dialog that says when an element is.
when-stamp-title = Tijdstempel
timeline-empty-stamp = Nog niets heeft een tijdstempel. Kies ‘Tijdstempel…’ in het menu van een element.

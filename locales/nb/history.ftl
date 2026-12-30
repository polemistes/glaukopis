# The full history of a document, in English.
# See locales/README.md.

history-title = Historikk
history-between = Mellom dokumentet og historikken
history-settings = Innstillinger for historikken
history-failed = Historikken kunne ikke leses.
history-reading = Leser historikken …

## When it is not kept

history-off = Historikken til dette dokumentet tas ikke vare på.
history-on-word = Hver endring tas vare på
history-off-word = Tas ikke vare på
history-off-about = Når den tas vare på, lagres hver endring, med hvem som gjorde den, og når: du kan se dokumentet slik det var på et hvilket som helst tidspunkt, og hente det tilbake. Historikken tar plass, og i et delt dokument viser den de andre hva hver enkelt skrev, og når.
history-turn-on = Ta vare på historikken

## The moments

# Someone whose name the history does not know.
history-someone = Noen
history-began = Historikken begynner
# The time a session began and ended.
history-span = { $from } – { $to }
# Older history that was merged, so that moments within it are gone.
history-merged = tatt vare på grovere
history-added = { $count ->
    [one] +1 tegn
   *[other] +{ $count } tegn
}
history-removed = { $count ->
    [one] −1 tegn
   *[other] −{ $count } tegn
}

## The document as it was

history-back = Tilbake til nå
history-as-it-was = Slik det var { $when }
history-marked = Det som er endret siden øyeblikket før, er merket i fargen til den som endret det.
history-map-not-there = Dette elementet fantes ikke da.
history-added-by = Lagt til av { $name }
history-removed-by = Fjernet av { $name }
history-changed-by = Endret av { $name }
# A cross-reference to a figure, a table or a part, where it is not known what it said.
history-pointer = kryssreferanse
# What was said by hand of a number along the text, after the number that was typed, if one was: 312, not shown.
history-number-counted = nummerert
history-number-not-counted = ikke nummerert
history-number-shown = vises
history-number-not-shown = vises ikke
history-number-again = begynner på nytt
history-number-not-again = fortsetter
history-number-joined = del av forrige
history-number-position = { $position ->
    [left] venstre marg
    [right] høyre marg
    [inner] indre marg
    [outer] ytre marg
    [text] i teksten
   *[above] over
}
history-name-moment = Gi øyeblikket et navn
history-name-placeholder = Navn
history-named = Øyeblikket heter «{ $name }».
history-bring-back-element = Hent tilbake elementet slik det var
history-bring-back-map = Hent tilbake alt som vises, slik det var
history-brought-back = Hentet tilbake slik det var. Angre tar det tilbake.
history-bring-back-failed = Det kunne ikke hentes tilbake.
history-open-copy = Åpne som et eget dokument
history-copy-name = { $name }, slik det var { $day }
history-copy-failed = Dokumentet kunne ikke lages.

## Archives

history-open-archive = Åpne et arkiv …
history-archive-kind = Historikk fra Glaukopis
history-archive-unread = Arkivet kunne ikke leses.
history-archive-of = Arkiv: { $name }
history-archive-close = Lukk

## Settings

history-keep = Ta vare på historikken
history-room = Historikken tar { $size }.
history-turn-off-title = Slutte å ta vare på historikken?
history-turn-off-message = Det som er tatt vare på, slettes. Selve dokumentet blir som det er.
history-turn-off-shared = Det som er tatt vare på, slettes, her og på datamaskinene til dem dokumentet er delt med. Selve dokumentet blir som det er.
history-turn-off = Slett historikken
history-finely = Eldre historikk
history-finely-about = Eldre endringer slås sammen, så de tar mindre plass og leses raskere; øyeblikk innenfor dem kan da ikke lenger skilles fra hverandre. Øyeblikk med navn, og de som gjennomganger sammenligner med, blir tatt vare på.
history-hourly = Slå sammen hver time til én etter
history-weeks = { $count ->
    [one] uke
   *[other] uker
}
history-daily = Slå sammen hver dag til én etter
history-months = { $count ->
    [one] måned
   *[other] måneder
}
history-before = Eldre historikk
history-before-choose = Velg et øyeblikk i historikken for å arkivere eller slette det som kom før det.
history-before-about = Historikken før { $when } kan arkiveres i en fil, for å ses på senere, eller slettes.
history-archive = Arkiver …
history-delete = Slett
history-archive-title = Arkivere historikken før { $when }?
history-delete-title = Slette historikken før { $when }?
history-cut-message = Det som blir igjen, begynner med dokumentet slik det var da.
history-cut-kept = { $count ->
    [one] Et øyeblikk med navn eller fra en gjennomgang ligger før, og kan ikke lenger ses her.
   *[other] { $count } øyeblikk med navn eller fra gjennomganger ligger før, og kan ikke lenger ses her.
}
history-cut-not-here = Historikken kan ikke tas ut før dette øyeblikket.
history-cut-failed = Historikken kunne ikke tas ut.
history-archive-until = til { $when }
history-archived = Historikken før { $when } er arkivert.
history-deleted = Historikken før { $when } er slettet.

## The text as Org: as it was and as it is, as a difference of two Org texts

history-show-org = Vis som Org
history-org-about = Teksten til elementet du ser på og alt under det, som Org: slik den var da, og slik den er nå. Linjer som er tatt ut, er merket med −, linjer som er satt inn, med +, og i linjer som er endret, er ordene som ble endret, merket.
history-org-same = Teksten er nå slik den var da.

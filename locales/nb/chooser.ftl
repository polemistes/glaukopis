# Hva du skriver: velgeren av hva et dokument er, som er malen til elementet,
# fanen Dokumenttype i Dokumentegenskaper.

chooser-title = Hva skriver du?
chooser-search = Søk i det som kan skrives
chooser-none-found = Ingenting heter det.
chooser-submission = Skriver du for et tidsskrift, et forlag eller etter en stilguide?
chooser-of-project = Lagret i dokumentet: ikke blant dokumenttypene på denne datamaskinen.

## Valg på sidene: hver type som en side av dokumentet satt i den, den som er
## tatt med sine få valg til høyre.

chooser-on-pages = Se dem på sidene
chooser-use = Bruk denne
chooser-back = Tilbake til sidene
chooser-as-it-is = Som den er

## Hva dokumentet har av typen som er i bruk, under den: delene typen har, hver
## med en hake der dokumentet har den, ellers med Legg til.

chooser-part-there = I dokumentet
chooser-part-add = Legg til
    .label = Legg til «{ $part }»

## Hvor mange dokumentet har av hver inndeling, etter reglene i typen:
## «Ingen deler · 12 kapitler · 31 avsnitt».

chooser-comes-to-part = { $count ->
    [0] Ingen deler
    [one] 1 del
   *[other] { $count } deler
}
chooser-comes-to-chapter = { $count ->
    [0] Ingen kapitler
    [one] 1 kapittel
   *[other] { $count } kapitler
}
chooser-comes-to-section = { $count ->
    [0] Ingen avsnitt
    [one] 1 avsnitt
   *[other] { $count } avsnitt
}
chooser-comes-to = { $word }: { $count }

## Ett skjema (planen fra 2026-11-22, trinn 2): en ny dokumenttype, laget øverst i velgeren og redigert i Utseende.

chooser-reading-failed = Referansestilene, utseendene og dokumenttypene kunne ikke leses

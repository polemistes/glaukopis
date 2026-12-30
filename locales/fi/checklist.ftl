# The checklist of a document (ADR 0038): what the template requires and
# the tree says, as remarks in the window of the document.

checklist-words = { $count ->
    [one] { $count } sana; asiakirjatyyppi sallii { $limit }.
   *[other] { $count } sanaa; asiakirjatyyppi sallii { $limit }.
}
# Where the document type counts the notes in its limit.
checklist-words-with-notes = { $count ->
    [one] { $count } sana, viitteet mukaan lukien; asiakirjatyyppi sallii { $limit }.
   *[other] { $count } sanaa, viitteet mukaan lukien; asiakirjatyyppi sallii { $limit }.
}
checklist-abstract-words = { $count ->
    [one] Tiivistelmässä on { $count } sana; asiakirjatyyppi sallii { $limit }.
   *[other] Tiivistelmässä on { $count } sanaa; asiakirjatyyppi sallii { $limit }.
}
checklist-keywords = { $count ->
    [one] { $count } avainsana; asiakirjatyyppi sallii { $limit }.
   *[other] { $count } avainsanaa; asiakirjatyyppi sallii { $limit }.
}
checklist-unplaced = { $count ->
    [one] Asiakirjatyyppi ei tee kantta: yhtä elementtiä, joka on kannen osa, ei tulosteta.
   *[other] Asiakirjatyyppi ei tee kantta: { $count } elementtiä, jotka ovat kannen osia, ei tulosteta.
}

## What the type asks of the front page.

checklist-anonymous = Asiakirjatyyppi vaatii anonyymin asiakirjan. Ota käyttöön Anonymisoi ikkunan Asiakirjan ominaisuudet kohdassa Tiedot.

## The order of the tree: what is said of the parts, and never mended.

# Works are cited in the text, and no element that is the part Bibliography stands under the document.
checklist-no-bibliography = Teoksiin viitataan, mutta asiakirjassa ei ole lähdeluetteloa. Lisää se valikosta Lisää.
# The parts the document has, in the order its type has them: "Title block · Abstract · The text · Bibliography".
checklist-order = Asiakirjatyypissä on nämä osat tässä järjestyksessä: { $parts }.

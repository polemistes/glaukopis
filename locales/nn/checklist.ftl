# The checklist of a document (ADR 0038): what the template requires and
# the tree says, as remarks in the window of the document.

checklist-words = { $count ->
    [one] { $count } ord; dokumenttypen tillèt { $limit }.
   *[other] { $count } ord; dokumenttypen tillèt { $limit }.
}
# Where the document type counts the notes in its limit.
checklist-words-with-notes = { $count ->
    [one] { $count } ord, notar medrekna; dokumenttypen tillèt { $limit }.
   *[other] { $count } ord, notar medrekna; dokumenttypen tillèt { $limit }.
}
checklist-abstract-words = { $count ->
    [one] Samandraget har { $count } ord; dokumenttypen tillèt { $limit }.
   *[other] Samandraget har { $count } ord; dokumenttypen tillèt { $limit }.
}
checklist-keywords = { $count ->
    [one] { $count } nøkkelord; dokumenttypen tillèt { $limit }.
   *[other] { $count } nøkkelord; dokumenttypen tillèt { $limit }.
}
checklist-unplaced = { $count ->
    [one] Dokumenttypen lagar ikkje noko omslag: eitt element som er ein del av omslaget, blir ikkje skrive ut.
   *[other] Dokumenttypen lagar ikkje noko omslag: { $count } element som er delar av omslaget, blir ikkje skrivne ut.
}

## What the type asks of the front page.

checklist-anonymous = Dokumenttypen ber om eit anonymt dokument. Slå på Anonymiser i Dokumenteigenskapar, under Opplysningar.

## The order of the tree: what is said of the parts, and never mended.

# Works are cited in the text, and no element that is the part Bibliography stands under the document.
checklist-no-bibliography = Det er vist til verk, og dokumentet har inga litteraturliste. Set inn ei med Set inn.
# The parts the document has, in the order its type has them: "Title block · Abstract · The text · Bibliography".
checklist-order = Dokumenttypen har desse delane i denne rekkjefølgja: { $parts }.

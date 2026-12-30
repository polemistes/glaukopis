# The checklist of a document (ADR 0038): what the template requires and
# the tree says, as remarks in the window of the document.

checklist-words = { $count ->
    [one] { $count } ord; dokumenttypen tillater { $limit }.
   *[other] { $count } ord; dokumenttypen tillater { $limit }.
}
# Where the document type counts the notes in its limit.
checklist-words-with-notes = { $count ->
    [one] { $count } ord, noter medregnet; dokumenttypen tillater { $limit }.
   *[other] { $count } ord, noter medregnet; dokumenttypen tillater { $limit }.
}
checklist-abstract-words = { $count ->
    [one] Sammendraget har { $count } ord; dokumenttypen tillater { $limit }.
   *[other] Sammendraget har { $count } ord; dokumenttypen tillater { $limit }.
}
checklist-keywords = { $count ->
    [one] { $count } nøkkelord; dokumenttypen tillater { $limit }.
   *[other] { $count } nøkkelord; dokumenttypen tillater { $limit }.
}
checklist-unplaced = { $count ->
    [one] Dokumenttypen lager ikke noe omslag: ett element som er en del av omslaget, skrives ikke ut.
   *[other] Dokumenttypen lager ikke noe omslag: { $count } elementer som er deler av omslaget, skrives ikke ut.
}

## What the type asks of the front page.

checklist-anonymous = Dokumenttypen ber om et anonymt dokument. Slå på Anonymiser i Dokumentegenskaper, under Opplysninger.

## The order of the tree: what is said of the parts, and never mended.

# Works are cited in the text, and no element that is the part Bibliography stands under the document.
checklist-no-bibliography = Det vises til verk, og dokumentet har ingen litteraturliste. Sett inn en med Sett inn.
# The parts the document has, in the order its type has them: "Title block · Abstract · The text · Bibliography".
checklist-order = Dokumenttypen har disse delene i denne rekkefølgen: { $parts }.

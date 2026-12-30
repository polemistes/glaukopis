# The checklist of a document (ADR 0038): what the template requires and
# the tree says, as remarks in the window of the document.

checklist-words = { $count ->
    [one] { $count } ord; dokumenttypen tillåter { $limit }.
   *[other] { $count } ord; dokumenttypen tillåter { $limit }.
}
# Where the document type counts the notes in its limit.
checklist-words-with-notes = { $count ->
    [one] { $count } ord, noterna inräknade; dokumenttypen tillåter { $limit }.
   *[other] { $count } ord, noterna inräknade; dokumenttypen tillåter { $limit }.
}
checklist-abstract-words = { $count ->
    [one] Sammanfattningen har { $count } ord; dokumenttypen tillåter { $limit }.
   *[other] Sammanfattningen har { $count } ord; dokumenttypen tillåter { $limit }.
}
checklist-keywords = { $count ->
    [one] { $count } nyckelord; dokumenttypen tillåter { $limit }.
   *[other] { $count } nyckelord; dokumenttypen tillåter { $limit }.
}
checklist-unplaced = { $count ->
    [one] Dokumenttypen gör inget omslag: ett element som är en del av omslaget skrivs inte ut.
   *[other] Dokumenttypen gör inget omslag: { $count } element som är delar av omslaget skrivs inte ut.
}

## What the type asks of the front page.

checklist-anonymous = Dokumenttypen kräver ett anonymt dokument. Slå på Anonymisera i Dokumentegenskaper, under Uppgifter.

## The order of the tree: what is said of the parts, and never mended.

# Works are cited in the text, and no element that is the part Bibliography stands under the document.
checklist-no-bibliography = Dokumentet hänvisar till verk men har ingen litteraturförteckning. Lägg till en med Infoga.
# The parts the document has, in the order its type has them: "Title block · Abstract · The text · Bibliography".
checklist-order = Dokumenttypen har de här delarna i den här ordningen: { $parts }.

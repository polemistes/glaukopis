# The checklist of a document (ADR 0038): what the template requires and
# the tree says, as remarks in the window of the document.

checklist-words = { $count ->
    [one] { $count } ord; dokumenttypen tillader { $limit }.
   *[other] { $count } ord; dokumenttypen tillader { $limit }.
}
# Where the document type counts the notes in its limit.
checklist-words-with-notes = { $count ->
    [one] { $count } ord, noter medregnet; dokumenttypen tillader { $limit }.
   *[other] { $count } ord, noter medregnet; dokumenttypen tillader { $limit }.
}
checklist-abstract-words = { $count ->
    [one] Resuméet har { $count } ord; dokumenttypen tillader { $limit }.
   *[other] Resuméet har { $count } ord; dokumenttypen tillader { $limit }.
}
checklist-keywords = { $count ->
    [one] { $count } nøgleord; dokumenttypen tillader { $limit }.
   *[other] { $count } nøgleord; dokumenttypen tillader { $limit }.
}
checklist-unplaced = { $count ->
    [one] Dokumenttypen laver intet omslag: ét element, der er en del af omslaget, udskrives ikke.
   *[other] Dokumenttypen laver intet omslag: { $count } elementer, der er dele af omslaget, udskrives ikke.
}

## What the type asks of the front page.

checklist-anonymous = Dokumenttypen kræver et anonymt dokument. Slå Anonymiser til i Dokumentegenskaber, under Oplysninger.

## The order of the tree: what is said of the parts, and never mended.

# Works are cited in the text, and no element that is the part Bibliography stands under the document.
checklist-no-bibliography = Der er citeret værker, og dokumentet har ingen litteraturliste. Sæt en ind med Indsæt.
# The parts the document has, in the order its type has them: "Title block · Abstract · The text · Bibliography".
checklist-order = Dokumenttypen har disse dele i denne rækkefølge: { $parts }.

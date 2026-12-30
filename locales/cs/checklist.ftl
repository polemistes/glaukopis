# The checklist of a document (ADR 0038): what the template requires and
# the tree says, as remarks in the window of the document.

checklist-words = { $count ->
    [one] { $count } slovo; typ dokumentu dovoluje nejvýše { $limit }.
    [few] { $count } slova; typ dokumentu dovoluje nejvýše { $limit }.
   *[other] { $count } slov; typ dokumentu dovoluje nejvýše { $limit }.
}
# Where the document type counts the notes in its limit.
checklist-words-with-notes = { $count ->
    [one] { $count } slovo včetně poznámek; typ dokumentu dovoluje nejvýše { $limit }.
    [few] { $count } slova včetně poznámek; typ dokumentu dovoluje nejvýše { $limit }.
   *[other] { $count } slov včetně poznámek; typ dokumentu dovoluje nejvýše { $limit }.
}
checklist-abstract-words = { $count ->
    [one] Abstrakt má { $count } slovo; typ dokumentu dovoluje nejvýše { $limit }.
    [few] Abstrakt má { $count } slova; typ dokumentu dovoluje nejvýše { $limit }.
   *[other] Abstrakt má { $count } slov; typ dokumentu dovoluje nejvýše { $limit }.
}
checklist-keywords = { $count ->
    [one] { $count } klíčové slovo; typ dokumentu dovoluje nejvýše { $limit }.
    [few] { $count } klíčová slova; typ dokumentu dovoluje nejvýše { $limit }.
   *[other] { $count } klíčových slov; typ dokumentu dovoluje nejvýše { $limit }.
}
checklist-unplaced = { $count ->
    [one] Typ dokumentu nevytváří obálku: jeden prvek, který je součástí obálky, se netiskne.
    [few] Typ dokumentu nevytváří obálku: { $count } prvky, které jsou součástmi obálky, se netisknou.
   *[other] Typ dokumentu nevytváří obálku: { $count } prvků, které jsou součástmi obálky, se netiskne.
}

## What the type asks of the front page.

checklist-anonymous = Typ dokumentu vyžaduje anonymní dokument. Zapněte Anonymizovat ve Vlastnostech dokumentu, v části Údaje.

## The order of the tree: what is said of the parts, and never mended.

# Works are cited in the text, and no element that is the part Bibliography stands under the document.
checklist-no-bibliography = V textu se citují díla a dokument nemá bibliografii. Vložte ji pomocí Vložit.
# The parts the document has, in the order its type has them: "Title block · Abstract · The text · Bibliography".
checklist-order = Typ dokumentu má tyto součásti v tomto pořadí: { $parts }.

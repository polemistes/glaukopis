# The checklist of a document (ADR 0038): what the template requires and
# the tree says, as remarks in the window of the document.

checklist-words = { $count ->
    [one] { $count } palavra; o tipo de documento permite { $limit }.
    [many] { $count } palavras; o tipo de documento permite { $limit }.
   *[other] { $count } palavras; o tipo de documento permite { $limit }.
}
# Where the document type counts the notes in its limit.
checklist-words-with-notes = { $count ->
    [one] { $count } palavra, notas incluídas; o tipo de documento permite { $limit }.
    [many] { $count } palavras, notas incluídas; o tipo de documento permite { $limit }.
   *[other] { $count } palavras, notas incluídas; o tipo de documento permite { $limit }.
}
checklist-abstract-words = { $count ->
    [one] O resumo tem { $count } palavra; o tipo de documento permite { $limit }.
    [many] O resumo tem { $count } palavras; o tipo de documento permite { $limit }.
   *[other] O resumo tem { $count } palavras; o tipo de documento permite { $limit }.
}
checklist-keywords = { $count ->
    [one] { $count } palavra-chave; o tipo de documento permite { $limit }.
    [many] { $count } palavras-chave; o tipo de documento permite { $limit }.
   *[other] { $count } palavras-chave; o tipo de documento permite { $limit }.
}
checklist-unplaced = { $count ->
    [one] O tipo de documento não faz capa: um elemento que é parte da capa não se imprime.
    [many] O tipo de documento não faz capa: { $count } elementos que são partes da capa não se imprimem.
   *[other] O tipo de documento não faz capa: { $count } elementos que são partes da capa não se imprimem.
}

## What the type asks of the front page.

checklist-anonymous = O tipo de documento pede um documento anónimo. Ligue Anonimizar em Propriedades do documento, sob Dados.

## The order of the tree: what is said of the parts, and never mended.

# Works are cited in the text, and no element that is the part Bibliography stands under the document.
checklist-no-bibliography = Citam-se obras, e o documento não tem bibliografia. Ponha uma com Inserir.
# The parts the document has, in the order its type has them: "Title block · Abstract · The text · Bibliography".
checklist-order = O tipo de documento tem estas partes por esta ordem: { $parts }.

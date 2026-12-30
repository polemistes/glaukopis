# Files that are brought in, each to become a tree of elements under
# the element in view (ADR 0012, 0037), in English. See locales/README.md.

documents-choose = Um documento a trazer
documents-filter = Documentos
documents-filter-all = Todos os ficheiros
documents-title-project = Um projeto a partir de um documento
documents-reading = A ler { $file }…
documents-no-pandoc = Os documentos deste tipo são lidos pelo Pandoc, que não está instalado ou não foi encontrado. Onde ele está pode dizer-se nas definições.
documents-unread = Não foi possível ler o ficheiro.
documents-title = Título
# What a document made of a file is called when the file has no title.
documents-untitled = Sem título

## The numbers written into its names, “3. The sea”, “Chapter 4: Spring”, and before its captions, “Figure 1:”: one check, off until it is checked, with a few of them under it, as they are written and as they will be. $count: how many names and captions have one.

## What the file holds, under the number of each.

documents-parts = { $count ->
    [one] Parte
    [many] Partes
   *[other] Partes
}
documents-words = { $count ->
    [one] Palavra
    [many] Palavras
   *[other] Palavras
}
documents-notes = { $count ->
    [one] Nota
    [many] Notas
   *[other] Notas
}
documents-figures = { $count ->
    [one] Figura
    [many] Figuras
   *[other] Figuras
}
documents-tables = { $count ->
    [one] Tabela
    [many] Tabelas
   *[other] Tabelas
}
documents-equations = { $count ->
    [one] Equação
    [many] Equações
   *[other] Equações
}

## How often the file cites works of the library, and works the library does not have.

documents-cited-in-library = Obras da biblioteca são citadas { $cited ->
        [1] uma vez
        [2] duas vezes
       *[other] { $cited } vezes
    }.
documents-cited-not-in-library = Obras que não estão na biblioteca são citadas { $missing ->
        [1] uma vez
        [2] duas vezes
       *[other] { $missing } vezes
    }.
documents-cited-both = Obras da biblioteca são citadas { $cited ->
        [1] uma vez
        [2] duas vezes
       *[other] { $cited } vezes
    }, e obras que não estão nela { $missing ->
        [1] uma vez
        [2] duas vezes
       *[other] { $missing } vezes
    }.

## The citations that were found in it (ADR 0015).

documents-found = { $count ->
    [one] Encontrou-se uma citação.
    [many] Encontraram-se { $count } citações.
   *[other] Encontraram-se { $count } citações.
}
documents-found-made = { $count ->
    [one] Encontrou-se uma citação, feita por um programa que guarda referências.
    [many] Encontraram-se { $count } citações, todas feitas por um programa que guarda referências.
   *[other] Encontraram-se { $count } citações, todas feitas por um programa que guarda referências.
}
documents-found-some-made = Encontraram-se { $count } citações, { $made } delas feitas por um programa que guarda referências.
documents-at-once = Fazer desde já citações das que o Zotero fez de obras que a biblioteca tem
documents-go-through-project = Percorrer as citações quando o projeto se fizer

## Making the elements.

# Over what the one who brings the file in should know of it.
documents-to-know = A saber
documents-making = A fazer o mapa…
documents-make-project = Fazer o projeto

## What an element inherits as a document

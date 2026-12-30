# Files that are brought in, each to become a tree of elements under
# the element in view (ADR 0012, 0037), in English. See locales/README.md.

documents-choose = Um ficheiro a trazer
documents-filter = Ficheiros de texto
documents-filter-all = Todos os ficheiros
# Over the window, where a file is brought into an element: by its name, and where it has none.
documents-title-into = Importar para «{ $name }»
documents-title-element = Importar para este elemento
documents-title-project = Importar um documento
documents-reading = A ler { $file }…
documents-no-pandoc = Os ficheiros deste tipo são lidos pelo Pandoc, que não está instalado ou não foi encontrado. Nas definições pode indicar-se onde está.
documents-unread = Não foi possível ler o ficheiro.
documents-title = Título
# What a document made of a file is called when the file has no title.
documents-untitled = Sem título

# The type that a new document, or one made of a file, is to have, over the field where it is chosen; and the type that one has, first in the panel beside its pages.
documents-type = Tipo de documento
# Under it, where the type has levels: a row for each depth of headings in the file, 1 the outermost, before what those headings become, Chapter.
documents-heading-depth = Título { $depth }

## The numbers written into its names, “3. The sea”, “Chapter 4: Spring”, and before its captions, “Figure 1:”: one check, off until it is checked, with a few of them under it, as they are written and as they will be. $count: how many names and captions have one.

documents-numbers = Deixar de fora os números ({ $count })
# In place of the name that is left, where the name was nothing but its number: “Chapter 4 → no name”.
documents-numbers-no-name = sem nome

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
    [one] Imagem
    [many] Imagens
   *[other] Imagens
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

documents-cited-in-library = As obras que estão entre as suas referências são citadas { $cited ->
        [1] uma vez
        [2] duas vezes
       *[other] { $cited } vezes
    }.
documents-cited-not-in-library = As obras que não estão entre as suas referências são citadas { $missing ->
        [1] uma vez
        [2] duas vezes
       *[other] { $missing } vezes
    }.
documents-cited-both = As obras que estão entre as suas referências são citadas { $cited ->
        [1] uma vez
        [2] duas vezes
       *[other] { $cited } vezes
    }, e as que não estão { $missing ->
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
    [one] Encontrou-se uma citação, feita por um gestor de referências.
    [many] Encontraram-se { $count } citações, todas feitas por um gestor de referências.
   *[other] Encontraram-se { $count } citações, todas feitas por um gestor de referências.
}
documents-found-some-made = Encontraram-se { $count } citações, { $made } delas feitas por um gestor de referências.
documents-at-once = Converter as citações do Zotero das obras que estão entre as suas referências
documents-go-through-element = Percorrer as citações quando o ficheiro for trazido
documents-go-through-project = Percorrer as citações quando o documento for feito

## Making the elements.

# Over what the one who brings the file in should know of it.
documents-to-know = Notas
documents-making = A trazer o ficheiro…
documents-make-element = Importar
documents-make-project = Fazer o documento
documents-failed = Não foi possível trazer o ficheiro.

## What an element inherits as a document

# Under a setting an element does not make, which it takes from the element named, over it.
documents-inherited-from = De { $name }

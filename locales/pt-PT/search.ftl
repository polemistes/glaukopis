# Searching: in the text of a document, in the edit box of an element, and
# through everything. See locales/README.md and docs/adr/0017.

## The bar over a text

search-find = Procurar
search-replace-with = Substituir por
search-replace = Substituir
search-replace-all = Substituir tudo
search-previous = Anterior
search-next = Seguinte
search-close = Fechar a procura
search-show-replace = Substituir também
search-hide-replace = Só procurar
# Which of those found is shown: "3 of 17".
search-count = { $current } de { $count }
search-found = { $count ->
    [one] Um encontrado
    [many] { $count } encontrados
   *[other] { $count } encontrados
}
search-nothing = Nada encontrado
search-invalid = Não é uma expressão regular
search-replaced = { $count ->
    [0] Nada substituído
    [one] Um substituído
    [many] { $count } substituídos
   *[other] { $count } substituídos
}

## The options

search-case = Distinguir maiúsculas
search-whole-words = Só palavras inteiras
search-accents = Ignorar os acentos
search-accents-sign = é=e
# The hint of the option: in a regular expression, \n and \p stand for the two breaks of a text.
search-regex = Uma expressão regular: \n é uma quebra de linha dentro de um parágrafo, \p uma quebra de parágrafo
search-selection = Só no texto selecionado
search-selection-none = Selecione texto primeiro, para procurar só nele
search-labels = Também nas citações, fórmulas e remissões
search-labels-outside = Também nas citações, fórmulas e remissões

## The search through everything

search-everything-field = Procurar nos documentos
search-last-project = O último documento
search-all-projects = Todos os documentos
search-reading = A ler { $name }…
search-no-projects = Não há documentos onde procurar.
search-more = { $count ->
    [one] e mais um
    [many] e mais { $count }
   *[other] e mais { $count }
}
search-everything-found = { $count ->
    [one] Um encontrado
    [many] { $count } encontrados
   *[other] { $count } encontrados
} { $projects ->
    [one] num documento
    [many] em { $projects } documentos
   *[other] em { $projects } documentos
}
# An association that has a name, with the elements at its ends and the sign of its arrow between: "Part 1 → Part 2", "Part 1 – Part 2" where it has none.
search-where-association = A associação { $ends }
search-where-note = Nota sobre { $work }
# Said before what was found in a note.
search-in-note = nota
search-untitled = Sem título
search-could-not-read = Não foi possível ler { $name }.
search-read-in-part = { $name } só foi lido em parte, e nele procura-se sem { $count ->
    [one] uma alteração que não foi possível ler
    [many] { $count } alterações que não foi possível ler
   *[other] { $count } alterações que não foi possível ler
}.

# The editor of texts: the tools for writing, citations and notes.
# See locales/README.md.

## The marks and the kinds of paragraph, in the bar over a selection and in
## the tools over the text.

editor-writing = Escrita
editor-italic = Itálico
editor-bold = Negrito
editor-small-capitals = Versaletes
editor-superscript = Expoente
editor-subscript = Índice
editor-struck = Rasurado
editor-quotation = Citação
editor-list = Lista
editor-text = Texto
editor-numbered-list = Lista numerada
editor-verse = Verso
editor-speaker = Quem fala
editor-direction = Didascália

## The name of the kind at the left of paragraphs of one kind standing together (a
## run); its menu says what is said of them.
editor-attribution = Atribuição
editor-epigraph = Epígrafe
editor-headword = Entrada
editor-gloss = Glosa
editor-code = Código
editor-break = Pausa
editor-draft = Nota de rascunho
editor-foreign = Palavras estrangeiras
editor-title-of-work = Título de obra
editor-term = Termo
editor-mention = Menção
editor-highlight = Realce
editor-underline = Sublinhado
editor-code-words = Código na linha
editor-scene = Cabeçalho de cena
editor-action = Ação
editor-character = Personagem
editor-dialogue = Diálogo
editor-parenthetical = Parêntese
editor-transition = Transição
editor-comment = Comentário
editor-parallel = Dois textos lado a lado
editor-paragraph-kind = Tipo de parágrafo
# Said of the button that shows the kind of paragraph the cursor is in.
editor-paragraph-kind-now = Tipo de parágrafo: { $kind }

## The menus of the kinds of paragraph and of words: those of the document, and under them those
## of the other document types, by type. And a kind of the writer's own, in its dialog.
editor-kinds-make = Criar um tipo…
editor-kinds-change-own = Alterar um tipo próprio…
editor-words-make = Criar um tipo de palavras…
# What a kind of words is based on when it is based on no kind in particular.
editor-plain-words = Palavras simples
editor-own-kind-new = Um tipo próprio
editor-own-kind-change = Alterar o tipo
editor-own-kind-name = Nome
editor-own-kind-name-taken = Já há um tipo com esse nome.
editor-own-kind-based-on = Baseado em
editor-own-kind-look = Em que difere
editor-own-kind-create = Criar
editor-own-kind-delete-title = Eliminar o tipo «{ $name }»?
editor-own-kind-delete-message = { $count ->
    [0] Nenhum texto é dele.
    [one] O que é dele num elemento fica como está, e compõe-se como texto nos documentos.
    [many] O que é dele em { $count } elementos fica como está, e compõe-se como texto nos documentos.
   *[other] O que é dele em { $count } elementos fica como está, e compõe-se como texto nos documentos.
}

## Citing, notes, and what is put into the text.

editor-note = Nota
editor-insert = Inserir
editor-equation = Equação
editor-table = Tabela…
editor-table-file = Tabela de um ficheiro…
editor-formula = Fórmula
editor-pointer = Remissão…
# What a picture that was pasted without a name of its own is called in the store of pictures.
editor-pasted-picture = imagem

## Choosing a work to cite.

editor-picker = Escolher uma referência
editor-picker-placeholder = Citar: autor, título, ano
editor-picker-search = Procurar referências
editor-picker-results = Referências
editor-picker-in-project = Neste projeto
editor-picker-recent = Acrescentadas há pouco
editor-picker-empty = A biblioteca está vazia.
editor-picker-no-match = Nada na biblioteca tem estas palavras.
editor-picker-type = Escreva para procurar na biblioteca.
editor-picker-new = Nova referência…
editor-picker-import = Importar…

## A citation, and each work in it.

editor-citation = Citação
editor-citation-add = Acrescentar uma obra
editor-citation-add-purpose = Acrescentar uma obra à citação
editor-citation-in-text = Autor no texto: Nagy (1979)
editor-citation-remove = Remover a citação
editor-citation-split = Separar as palavras da citação
editor-citation-split-hint = As palavras antes e depois passam a texto da linha, e cada obra a uma citação própria, com a sua página e nada mais
editor-citation-not-in-library = Esta referência não está na biblioteca.
editor-citation-edit-reference = Alterar a referência
editor-citation-before = Antes
editor-citation-after = Depois
editor-citation-locator-kind = Tipo de lugar
editor-citation-suppress-author = O autor é nomeado na minha frase: dar só o ano
editor-citation-remove-work = Remover esta obra
# Stands in the text in place of a citation of a work that is in neither the library nor the document.
editor-citation-missing = [referência não encontrada]
# Stands in the text in place of a citation of no work.
editor-citation-empty = (citação)

## The kinds of place in a work a citation can point to, as the menu of a
## citation names them.

editor-locator-page = Página
editor-locator-chapter = Capítulo
editor-locator-section = Secção
editor-locator-paragraph = Parágrafo
editor-locator-line = Linha
editor-locator-verse = Verso
editor-locator-book = Livro
editor-locator-volume = Volume
editor-locator-part = Parte
editor-locator-column = Coluna
editor-locator-folio = Fólio
editor-locator-figure = Figura
editor-locator-note = Nota
editor-locator-number = Número
editor-locator-sub-verbo = Sub verbo

## A note, in the panel it is written in.

# The number is that of the note, or a letter for a note that stands in a place of its own.
editor-note-numbered = Nota { $number }
editor-note-place = Onde a nota fica
editor-note-place-foot = No rodapé da página
editor-note-place-end = No fim do texto
editor-note-placeholder = O texto da nota

## Stage 3 of the sides, the panes and the bars (agent "bars")

## The words beside a line, in the margin across from the numbers

## Where a line begins, and the step (stage 4 of the contributors and the lines)

## The ground of words, a highlight with a choice of colours (record 0116): a tool in the bar of a text, and under Marks. The name of it is editor-highlight, above. It goes into every document.

## The menu of spelling in the row of writing tools (record 0170), and the dialog of the document's language.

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
editor-quotation = Citação em bloco
editor-list = Lista
editor-text = Texto
editor-numbered-list = Lista numerada
editor-todo = Por fazer
editor-caption = Legenda
editor-table-caption = Legenda de tabela
editor-verse = Verso
editor-speaker = Quem fala
editor-direction = Didascália

## The name of the kind at the left of paragraphs of one kind standing together (a
## run); its menu says what is said of them.
editor-run-select = Selecionar estes parágrafos
editor-run-to-text = Passar a texto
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
editor-caption-number = Número da legenda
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
# It was pasted in a cell of a table, or in one of two texts side by side. Of an image, a table or an equation it is said by name: figures-cannot-stand.
editor-copied-cannot-stand = O que foi copiado não pode ficar aqui
# The same of what was dragged there.
editor-dragged-cannot-stand = O que foi arrastado não pode ficar aqui
editor-tab = Tabulação
editor-page-break = Quebra de página
editor-column-break = Quebra de coluna
editor-paragraph-kind = Tipo de parágrafo
# Said of the button that shows the kind of paragraph the cursor is in.
editor-paragraph-kind-now = Tipo de parágrafo: { $kind }

## The menus of the kinds of paragraph and of words: those of the document, and under them those
## of the other document types, by type. And a kind of the writer's own, in its dialog.

# A submenu with the document types that have kinds which the document lacks, each with those.
editor-kinds-of-types = Outros tipos de documento
editor-kinds-mixed = Vários
editor-kinds-make = Criar um tipo…
editor-kinds-change-own = Alterar um tipo próprio…
# A submenu of the kinds: each opens everything that can be said of how that kind looks, on the pages.
editor-kinds-look = Aspeto
editor-words-make = Criar um tipo de palavras…
# What a kind of words is based on when it is based on no kind in particular.
editor-plain-words = Palavras simples
# The language of a passage, from a word to many paragraphs: it has no look of its own.
editor-language = Língua
editor-language-of-text = A língua do próprio texto
editor-language-other = Outra língua…
editor-language-other-title = A língua da passagem
editor-language-tag = Código da língua
editor-language-no-tag = Isso não é um código de língua: um código é como «grc», «la» ou «de-CH».
editor-language-unnamed = Uma língua para a qual o sistema não tem nome: o código fica como está escrito.
editor-language-suggested = Línguas muito citadas
editor-own-kind-new = Um tipo próprio
editor-own-kind-change = Alterar o tipo
editor-own-kind-name = Nome
editor-own-kind-name-taken = Já há um tipo com esse nome.
editor-own-kind-based-on = Baseado em
editor-own-kind-look = Aspeto
# Of a kind: the words that a paragraph which is given it gets at its start ("Theorem 3."); its key, Ctrl+Alt and a digit; whether it is printed, or a note to oneself; whether every space and sign of it stays as it is typed; and whether it stands in the menu Paragraph kind, and in the menu Words kind.
editor-kind-begins = Começa por
    .also = rótulo, número, prefixo, número de ordem
editor-kind-key = Tecla
    .also = atalho, teclado
editor-kind-printed = Impresso
    .also = nota, rascunho, escondido
editor-kind-as-written = Manter tal como escrito
    .also = código, literal, espaços
editor-kind-menu = Menu dos tipos de parágrafo
editor-kind-words-menu = Menu dos tipos de palavras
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
editor-insert-part = Parte
editor-spelling-checked = Ortografia · verificada enquanto escreve
editor-spelling-unchecked = Ortografia · não verificada
editor-equation = Equação
editor-table = Tabela…
editor-table-file = Tabela de um ficheiro…
editor-formula = Fórmula
editor-pointer = Remissão…
editor-target = Destino de remissão
# Puts the next number of a numbering at the cursor: one of the places in the text that a numbering numbers.
editor-number = Número
# Turned on, each press in the text puts the next number there.
editor-place-numbers = Colocar números
# Where a number that was typed in the text is selected: finds all that are typed like it, and makes numbers of a numbering of them.
editor-numbers-like-this = Fazer números de todos como este…
# The window of that: which numbering they become numbers of, one that is there or a new one, and of a new one to which element it belongs.
editor-like-title = Fazer números de todos como este
editor-like-numbering = Numeração
editor-like-new = Nova
editor-like-belongs = Pertence a
editor-like-found = { $count ->
    [one] Encontrou-se um
    [many] Encontraram-se { $count }
   *[other] Encontraram-se { $count }
}
# Ticks all that were found, or none of them.
editor-like-all = Todos
editor-like-none = Nenhum
# Beside a number that does not come after those before it, as a year among the numbers of verses.
editor-like-not-in-order = Fora de ordem
editor-like-make = { $count ->
    [one] Fazer um número
    [many] Fazer { $count } números
   *[other] Fazer { $count } números
}
# Seen while Place numbers is on: the name of the numbering, and the number that the next press puts.
editor-placing = { $name }: { $number }
# What a picture that was pasted without a name of its own is called in the store of pictures.
editor-pasted-picture = imagem

## Choosing a work to cite.

editor-picker = Escolher uma referência
editor-picker-placeholder = Citar: autor, título, ano
editor-picker-search = Procurar referências
editor-picker-results = Referências
editor-picker-in-project = Neste documento
editor-picker-recent = Acrescentadas há pouco
editor-picker-empty = Ainda não tem referências.
editor-picker-no-match = Nenhuma das suas referências tem estas palavras.
editor-picker-type = Escreva para procurar nas suas referências.
editor-picker-new = Nova referência…
editor-picker-import = Importar…

## A citation, and each work in it.

editor-citation = Citação
editor-citation-add = Acrescentar uma obra
editor-citation-add-purpose = Acrescentar uma obra à citação
editor-citation-in-text = Autor no texto: Nagy (1979)
editor-citation-remove = Remover a citação
# Copying the citation as the reference style of its document writes it.
editor-citation-copy = Copiar a citação
editor-citation-split = Dividir a citação
editor-citation-split-hint = As palavras antes e depois passam a texto da linha, e cada obra a uma citação própria, com a sua página e nada mais
editor-citation-not-in-library = Não tem esta referência.
editor-citation-edit-reference = Editar a referência
editor-citation-before = Antes
editor-citation-after = Depois
editor-citation-locator-kind = Localizador
editor-citation-suppress-author = Omitir o autor
editor-citation-remove-work = Remover esta obra
# A reference was dropped where a citation cannot stand, and the cursor is in no such place either.
editor-citation-no-place = Uma citação não pode ficar aí
# The document keeps a copy of every reference it cites; this one could not be read from the library.
editor-reference-not-kept = Não foi possível guardar a referência com o documento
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
editor-note-place = Colocação
editor-note-place-format = Como no tipo de documento
editor-note-place-foot = No rodapé da página
editor-note-place-end = No fim do texto
editor-note-placeholder = O texto da nota

## Stage 3 of the sides, the panes and the bars (agent "bars")
editor-words-kind = Tipo de palavras
editor-words-kind-now = Tipo de palavras: { $kind }
editor-marks = Marcas
# The button of the row of tools over a phone's keyboard that holds, as submenus, the menus the row has no room for: Words kind, Marks, Highlight colour, Insert.
editor-more = Mais
editor-marks-shown = Marcas de formatação
editor-breaks = Quebras e espaços
# The heading over the two choices of what the Enter key makes in a text: a break between paragraphs, or a break of the line within the paragraph.
editor-enter-key = Tecla Enter
editor-enter-paragraph = Quebra de parágrafo
editor-enter-line = Quebra de linha
editor-image = Imagem
# A name or a number that follows what it says: a menu of those there are.
editor-field = Campo

## The words beside a line, in the margin across from the numbers

editor-annotation = Anotação
# In the right-click menu of the text.
editor-annotation-item = Anotação…
# Its field, named by the margin that it stands in.
editor-annotation-right = Margem direita
editor-annotation-left = Margem esquerda

## Where a line begins, and the step (stage 4 of the contributors and the lines)
# In the right-click menu of the text, with a check while the line the cursor is in does so.
editor-line-continues = Começa onde a linha anterior acabou

# In the right-click menu of the text, in a point of a numbered list, with a check where the list is counted from 1 there.
editor-list-begin-again = Recomeçar aqui

# Read aloud of what is seen in the margin where a numbering is started and stopped, with the formatting marks. { $name } is the name of the numbering.
editor-numbering-start = Início de { $name }
editor-numbering-stop = Fim de { $name }

## The ground of words, a highlight with a choice of colours (record 0116): a tool in the bar of a text, and under Marks. The name of it is editor-highlight, above. It goes into every document.

# In the menu of colours for a highlight: takes the highlight away.
editor-highlight-none = Nenhum
# The colours of that menu, those of marker pens, by their plain names.
editor-highlight-yellow = Amarelo
editor-highlight-green = Verde
editor-highlight-blue = Azul
editor-highlight-pink = Cor-de-rosa
editor-highlight-orange = Laranja
editor-highlight-purple = Roxo
editor-highlight-grey = Cinzento
# The last entry of that menu: opens the system's own window for choosing any colour.
editor-highlight-other = Mais cores…
# The button in the bar of a text that opens that menu of colours.
editor-highlight-colour = Cor do realce

## The menu of spelling in the row of writing tools (record 0170), and the dialog of the document's language.
editor-language-document-title = A língua do documento

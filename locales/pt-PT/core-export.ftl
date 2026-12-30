# What the core says of making documents and previews, of reference styles
# and of document formats, in English. See locales/README.md.

## Making a document.

core-export-picture-missing = A imagem «{ $name }» não está neste computador, e fica de fora.
# Pictures that are in the store, and could not be put where the document is made: $error is why the first could not.
core-export-files-not-placed = { $count ->
    [one] Não foi possível pôr o ficheiro de uma imagem onde o documento é feito, e a imagem fica fora dele: { $error }
    [many] Não foi possível pôr os ficheiros de { $count } imagens onde o documento é feito, e as imagens ficam fora dele: { $error }
   *[other] Não foi possível pôr os ficheiros de { $count } imagens onde o documento é feito, e as imagens ficam fora dele: { $error }
}
core-export-cover-left-out = Não foi possível pôr a imagem da capa onde o livro é feito, e o livro fica sem capa: { $error }
core-export-pages-uncounted = Algumas páginas não são contadas. Este tipo de ficheiro conta todas as páginas, por isso os números depois delas são mais altos do que nas páginas.
core-export-astray = { $count ->
    [one] Uma remissão do texto remete para algo que não se compõe, ou para o número de algo que não o tem. Fica marcada como [?].
    [many] { $count } remissões do texto remetem para o que não se compõe, ou para o número do que não o tem. Ficam marcadas como [?].
   *[other] { $count } remissões do texto remetem para o que não se compõe, ou para o número do que não o tem. Ficam marcadas como [?].
}
# What was left out of a file for Word or Writer by what was chosen: $name is what a numbering is called.
core-export-left-numbers = { $count ->
    [one] Um número de { $name } fica de fora.
    [many] { $count } números de { $name } ficam de fora.
   *[other] { $count } números de { $name } ficam de fora.
}
core-export-left-annotations = { $count ->
    [one] Uma anotação fica de fora.
    [many] { $count } anotações ficam de fora.
   *[other] { $count } anotações ficam de fora.
}
core-export-left-boxes = { $count ->
    [one] Fica de fora o que uma moldura mostra nas páginas.
    [many] Fica de fora o que { $count } molduras mostram nas páginas.
   *[other] Fica de fora o que { $count } molduras mostram nas páginas.
}
# Of a numbering of the lines as they fall on the pages; $name: what it is called.
core-export-left-lines = Os números de { $name } ficam de fora.
# A numbering without a name, by what it numbers.
core-export-numbers-passages = Passagens
core-export-numbers-paragraphs = Parágrafos
core-export-numbers-lines = Linhas
core-export-numbers-page-lines = Linhas da página
core-export-numbers-places = Lugares no texto
# Texts of a preview that the interface did not send again, and that were not kept: it sends them all.
core-export-lacking = { $count ->
    [one] { $count } texto do documento não foi enviado, e não está guardado.
    [many] { $count } textos do documento não foram enviados, e não estão guardados.
   *[other] { $count } textos do documento não foram enviados, e não estão guardados.
}
core-export-reading-made = ao ler o ficheiro que se fez

# What Glaukopis makes deeper down than the parts, about the element it stands under; the name is the element's.
core-export-made-kept-citations = As citações ficam como foram escritas, e a bibliografia de { $name } fica a cargo do programa que as compõe.
core-export-made-biblatex-within = O BibLaTeX não pode recomeçar as citações sob { $name }, que tem bibliografias sob si: a sua bibliografia enumera o que se cita sob ele, numerado como no documento inteiro.
# What stands for that name, where the element has none.
core-export-element-unnamed = um elemento sem nome

## The pattern document, from which Word and OpenDocument take their styles.

core-export-pattern-unreadable = não foi possível ler o documento-modelo: { $error }
core-export-pattern-lacks = o documento-modelo não tem { $name }
core-export-pattern-reading = ao ler o documento-modelo
core-export-pattern-writing = ao escrever o documento-modelo

## Formulas, as they are shown where they are written.

core-export-formula-incomplete = A fórmula acaba antes de estar completa.
# The command is as it was written: \frac.
core-export-formula-unknown = { $command } é desconhecido.
core-export-formula-unexpected = { $what } não era esperado onde está.
core-export-formula-unreadable = Não foi possível ler a fórmula.
core-export-formula-too-long = A fórmula é demasiado longa.
# In what is said of a document that was made: a formula that could not be read. The formula is as it was written, cut where it is long; the problem is one of the sentences above.
core-export-formula-as-written = «{ $formula }» fica como foi escrita. { $problem }

## Reference styles.

core-export-style-bad-id = «{ $id }» não pode ser o identificador de um estilo
core-export-not-a-style = Isto não é um estilo: { $error }.
core-export-not-a-style-begin = Isto não é um estilo: não começa por <style>.
core-export-dependent-style = Este estilo apenas nomeia outro, de que toma a forma. Obtenha antes esse, pelo nome.
core-export-style-unreadable = Não foi possível voltar a ler o estilo.
# The reference style kept in the document is not a style; Harvard is used in its place. $error is what is wrong with it, a sentence.
core-export-style-held-unread = Não foi possível ler o estilo de citação guardado no documento, e usa-se Harvard em seu lugar. { $error }
core-export-style-needs-name = Um estilo precisa de um nome.
core-export-style-own-only = Só os estilos próprios se podem eliminar.
# Shown after "not found: ".
core-export-the-reference-style = o estilo de citação «{ $id }»
core-export-any-reference-style = estilo de citação nenhum
core-export-a-reference-cited = uma referência que é citada
core-export-the-style = o estilo «{ $id }»

## Templates.

core-export-template-bad-id = «{ $id }» não pode ser o identificador de um tipo de documento
core-export-the-template = o tipo de documento «{ $id }»
core-export-output-not-yet = O ficheiro «{ $id }» do tipo de documento ainda não se pode fazer: por agora, só se faz o documento.
core-export-output-unknown = O tipo de documento não faz nenhum ficheiro «{ $id }».

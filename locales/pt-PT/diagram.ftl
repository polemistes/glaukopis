# A document as a diagram: the elements on a canvas, their branches and associations.

diagram-map = Diagrama
diagram-idea = Nome
diagram-new-here = Novo elemento aqui
diagram-open-as-map = Entrar
diagram-show-all = Mostrar o diagrama inteiro
diagram-tidy = Arrumar o diagrama inteiro
# The keys are shown as keys, where the variables stand.
diagram-hint-empty = { $alt }+{ $enter } acrescenta um elemento depois do selecionado · { $alt }+{ $shift }+{ $enter } um sob ele · duplo clique para escrever
diagram-hint-linking = Clique no elemento a associar, ou vá até ele com as setas e prima { $enter } · { $esc } para desistir
diagram-link-handle = Arraste até outro elemento para os associar

## The view

diagram-view = Vista
diagram-zoom-out = Reduzir
diagram-zoom-in = Ampliar
diagram-actual-size = Tamanho real
# How large the diagram is shown, in hundredths of its size.
diagram-zoom = { $percent } %

## Copying and pasting elements.

diagram-copied = { $count ->
    [one] Um elemento copiado, com tudo o que está sob ele
    [many] { $count } elementos copiados, com tudo o que está sob eles
   *[other] { $count } elementos copiados, com tudo o que está sob eles
}
diagram-cut = { $count ->
    [one] Um elemento está cortado: muda-se para onde o colar
    [many] { $count } elementos estão cortados: mudam-se para onde os colar
   *[other] { $count } elementos estão cortados: mudam-se para onde os colar
}
diagram-paste-here = Colar aqui
diagram-nothing-copied = Ainda nada foi copiado
diagram-pasted-elsewhere = O que foi copiado é de outro documento, e não pode ser colado aqui

## Fewer words, stage 2 (agent "chrome"): the words of the menus.

# The tooltips of the mark that folds an element in the diagram.
diagram-unfold-sub = Desdobrar os subelementos
diagram-fold-sub = Recolher os subelementos

## The diagram as a picture (2026-10-26).

diagram-save-svg = Guardar o diagrama como SVG…
diagram-save-image = Guardar o diagrama como imagem…
diagram-save-svg-title = Guardar o diagrama como SVG
diagram-save-image-title = Guardar o diagrama como imagem
diagram-file-svg = SVG
diagram-file-png = Imagem PNG
# $name is the name of the file.
diagram-saved = O diagrama foi guardado como «{ $name }»
diagram-saved-size = O diagrama foi guardado como «{ $name }», { $width } × { $height } píxeis
diagram-saved-no-fonts = Não foi possível pôr as fontes no ficheiro: mostra-se nas fontes de quem o abrir.
diagram-save-failed = Não foi possível guardar o diagrama
diagram-too-large-for-image = O diagrama é demasiado grande para uma imagem: guarde-o como SVG.

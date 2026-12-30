# Timelines: when elements are, and a document seen along an axis of time.

timeline-title = Linha cronológica
timeline-view = A linha cronológica
timeline-settings = A linha cronológica
timeline-axis = Eixo
timeline-axis-dates = Datas
timeline-axis-units = Unidades próprias
timeline-dates-hint = Anos, com BC onde for preciso: 431 BC, c. 480 BCE, 1453-05-29; por agora, os meses e os séculos em inglês: May 1453, 5th century BC.
timeline-unit = Nome da unidade
timeline-units-hint = Os tempos são números da unidade: Ano 12, Dia 3, ou só 12. Podem ser negativos.
timeline-lanes = Faixas
timeline-lanes-given = Cada subelemento direto do elemento à vista é uma faixa, até que escolha outras. Uma faixa contém o que está colocado no seu ramo; a sua própria colocação, se a tiver, é o período da faixa.
timeline-lanes-chosen = As faixas que escolheu, pela ordem do texto.
timeline-lanes-reset = De novo cada subelemento direto do elemento à vista
timeline-one-lane = Uma faixa
timeline-each-child = { $count ->
    [one] Uma faixa para o seu subelemento
    [many] Uma faixa para cada um dos { $count } subelementos
   *[other] Uma faixa para cada um dos { $count } subelementos
}
timeline-no-branches = O elemento à vista ainda não tem nada sob ele.
timeline-lanes-by-kind = Faixas por etiqueta
timeline-lanes-by-kind-hint = Uma faixa própria para cada elemento que tem a mesma etiqueta: cada personagem, cada lugar.
timeline-each-of-kind = Uma faixa para cada um
timeline-chronology = Acrescentar uma cronologia ao documento
timeline-chronology-title = Cronologia
timeline-chronology-when = Quando
timeline-chronology-what = O quê
timeline-chronology-made = Acrescentou-se uma cronologia ao documento
timeline-elsewhere = Noutro lado do documento
timeline-elsewhere-chosen = As faixas estão escolhidas: o que não está em nenhuma delas fica aqui. Clique para escolher as faixas de novo.
timeline-ordered = Por ordem, sem datas
timeline-unplaced = { $count ->
    [one] Um elemento não pôde ser colocado:
    [many] { $count } elementos não puderam ser colocados:
   *[other] { $count } elementos não puderam ser colocados:
}
timeline-contradiction = não pode estar onde diz que está
# Dragging what is placed, and placing what is not.
timeline-moving = Mover arrastando
timeline-without = Elementos sem tempo
timeline-waiting-hint = Sem datação
timeline-unknown = remete para o que não está colocado, ou para um tempo que não se consegue ler

## Saying when an element is
when-clear = Remover a datação
when-kind = Num ponto, ou ao longo de um período
when-point = Num ponto
when-span = Ao longo de um período
when-when = Quando
when-start = De
when-end = A
when-at = Num tempo
when-after = Depois de um elemento
when-before = Antes de um elemento
when-between = Entre dois elementos
when-during = Durante um elemento
when-time = Tempo
when-unread = Isto não se consegue ler como um tempo.
when-after-what = Depois de
when-before-what = Antes de
when-during-what = Durante
when-choose = Escolher um elemento…
when-approx = Aproximadamente
# A margin either side of a written time, drawn fading away both ways from it.
when-margin = Mais ou menos
when-margin-unread = Isto não se consegue ler como uma duração.
when-hint-dates = Leem-se anos, datas, meses, séculos e décadas, com BC ou BCE onde for preciso; por agora, os meses e os séculos em inglês. Um ano vale pelo ano inteiro.
when-hint-units = Os tempos são números da unidade da linha cronológica, definida sob as suas faixas. «Ano 12» e «12» são o mesmo.
when-bc = a.C.
# $month: 1 to 12; $year: as written.
when-month-of = { $year }, mês { $month }
# How a placement is said beside the element: "after the quarrel, before the embassy";
# $name is the name of the element it is placed by.
when-said-after-name = depois de { $name }
when-said-before-name = antes de { $name }
when-said-during-name = durante { $name }
when-said-to = a
when-said-approx = c.

## Fewer words, stage 2 (agent "chrome"): the words of the menus.

when-stamp = Datação…
# The title of the dialog that says when an element is.
when-stamp-title = Datação
timeline-empty-stamp = Ainda nada tem datação. Escolha «Datação…» no menu de um elemento.

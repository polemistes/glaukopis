# Reviewing changes afterwards (ADR 0022): the panel of changes beside the
# text, in English. See locales/README.md.

review-title = Alterações
review-since-last = Desde a última revisão
review-since-beginning = Desde o início do histórico
review-since-session = Desde que { $who } começou, { $when }
review-since-named = Desde «{ $name }»
# When the moment compared with was, under what it is.
review-since-when = A partir de { $when }
# Mends a review that has gone wrong: what was accepted since the moment
# reviewed from is forgotten, and those changes are shown again.
review-forget-accepted = Esquecer o que aceitou
review-own = As suas alterações também
review-show-org = Mostrar como Org
review-unit = Rever por
review-by-sentence = Frase
review-by-paragraph = Parágrafo
review-left = { $count ->
    [one] Falta uma alteração
    [many] Faltam { $count } alterações
   *[other] Faltam { $count } alterações
}
review-position = { $index } de { $count }
review-working = A apurar as alterações…
review-failed = Não foi possível apurar as alterações.
review-nothing = Nada por rever
review-nothing-text = Todas as alterações que os outros fizeram desde então foram aceites.
review-list = As alterações

## What a change is.

review-kind-changed = Alterado
review-kind-added = Texto novo
review-kind-removed = Texto eliminado
review-kind-moved = Movido
review-kind-divided = Dividido
review-kind-joined = Unido
review-kind-object = { $what ->
    [figure] Imagem
    [table] Tabela
    [equation] Equação
    [citation] Citação
    [math] Fórmula
    [footnote] Nota
    [crossref] Remissão
    [place] Número
   *[other] Uma coisa que não é texto
}
review-kind-put-in = Inserção: { $what }
review-kind-taken-out = Remoção: { $what }
review-kind-altered = Alteração: { $what }
review-element-added = Elemento acrescentado
review-element-removed = Elemento eliminado
review-element-moved = Elemento movido
review-element-heading = Impresso como título
review-element-no-heading = Já não impresso como título
review-element-printed-usual = Nome impresso como diz o documento
review-element-excluded = Já não se imprime
review-element-included = De novo impresso
review-element-only-in-boxes = Só em molduras daqui em diante
review-element-not-only-in-boxes = Já não só em molduras
review-element-other = Elemento alterado
# One of the numberings of an element, by its name: Numbering “Verse” added.
review-numbering-added = Numeração «{ $name }» acrescentada
review-numbering-removed = Numeração «{ $name }» eliminada
review-numbering-changed = Numeração «{ $name }» alterada
# For an element and what is under it.
review-numbering-off = Numeração «{ $name }» desativada
review-numbering-on = Numeração «{ $name }» ativada
review-numbering-turned = Numeração «{ $name }» iniciada ou terminada no texto
review-numbering-ordered = Numerações por outra ordem
# Where a change is: the name of the element.
review-in = Em «{ $element }»
review-moved-from = De «{ $element }»
review-untitled = Sem título
review-gone-element = Um elemento que já lá não está
review-was = Como estava
review-is = Como está
review-nothing-there = Nada
review-someone = Alguém
review-now-under = Agora sob «{ $element }»
review-was-under = Estava sob «{ $element }»

## What is done with a change.

review-accept = Aceitar
review-reject = Rejeitar
review-later = Mais tarde
review-previous = Alteração anterior
review-rejected-elsewhere = Um elemento que foi eliminado traz-se de volta a partir do histórico, e uma célula com a sua tabela.
review-versions = O seu histórico
review-versions-count = { $count ->
    [one] Uma versão
    [many] { $count } versões
   *[other] { $count } versões
}
review-versions-reading = A ler o seu histórico…
review-versions-none = Nada aconteceu entre as duas pontas.
review-versions-failed = Não foi possível ler o seu histórico.
review-version-by = { $who }, { $when }
review-accept-up-to = Aceitar até aqui
review-use-version = Usar esta versão

## Without the history.

review-no-history = O histórico deste documento não é guardado
review-no-history-text = As alterações reveem-se a partir do histórico do documento, que diz quem alterou o quê, e quando. Guarda-se a partir do momento em que se liga.
review-turn-on = Guardar o histórico
review-turn-on-elsewhere = Liga-se com o histórico do documento.

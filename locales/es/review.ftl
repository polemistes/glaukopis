# Reviewing changes afterwards (ADR 0022): the panel of changes beside the
# text, in English. See locales/README.md.

review-title = Cambios
review-since-last = Desde su última revisión
review-since-beginning = Desde que empezó el historial
review-since-session = Desde que empezó { $who }, { $when }
review-since-named = Desde «{ $name }»
# When the moment compared with was, under what it is.
review-since-when = Desde { $when }
# Mends a review that has gone wrong: what was accepted since the moment
# reviewed from is forgotten, and those changes are shown again.
review-forget-accepted = Olvidar lo que aceptó
review-own = También sus propios cambios
review-show-org = Mostrar como Org
review-unit = Revisar por
review-by-sentence = Frase
review-by-paragraph = Párrafo
review-left = { $count ->
    [one] Queda un cambio
    [many] Quedan { $count } de cambios
   *[other] Quedan { $count } cambios
}
review-position = { $index } de { $count }
review-working = Calculando los cambios…
review-failed = No se pudieron calcular los cambios.
review-nothing = No queda nada que revisar
review-nothing-text = Se ha aceptado todo lo que los demás han cambiado desde entonces.
review-list = Los cambios

## What a change is.

review-kind-changed = Cambiado
review-kind-added = Texto nuevo
review-kind-removed = Texto eliminado
review-kind-moved = Movido
review-kind-divided = Dividido
review-kind-joined = Unido
review-kind-object = { $what ->
    [figure] Imagen
    [table] Tabla
    [equation] Ecuación
    [citation] Cita
    [math] Fórmula
    [footnote] Nota
    [crossref] Remisión
    [place] Número
   *[other] Algo que no es texto
}
review-kind-put-in = Insertado: { $what }
review-kind-taken-out = Quitado: { $what }
review-kind-altered = Cambiado: { $what }
review-element-added = Elemento añadido
review-element-removed = Elemento eliminado
review-element-moved = Elemento movido
review-element-heading = Impreso como encabezado
review-element-no-heading = Ya no se imprime como encabezado
review-element-printed-usual = El nombre se imprime como dice el documento
review-element-excluded = Ya no se imprime
review-element-included = Se imprime de nuevo
review-element-only-in-boxes = Solo en marcos desde ahora
review-element-not-only-in-boxes = Ya no solo en marcos
review-element-other = Elemento cambiado
# One of the numberings of an element, by its name: Numbering “Verse” added.
review-numbering-added = Se añadió la numeración «{ $name }»
review-numbering-removed = Se eliminó la numeración «{ $name }»
review-numbering-changed = Se cambió la numeración «{ $name }»
# For an element and what is under it.
review-numbering-off = Se desactivó la numeración «{ $name }»
review-numbering-on = Se activó la numeración «{ $name }»
review-numbering-turned = La numeración «{ $name }» se inició o se detuvo en el texto
review-numbering-ordered = Numeraciones en otro orden
# Where a change is: the name of the element.
review-in = En «{ $element }»
review-moved-from = De «{ $element }»
review-untitled = Sin título
review-gone-element = Un elemento que ya no está
review-was = Como estaba
review-is = Como está
review-nothing-there = Nada
review-someone = Alguien
review-now-under = Ahora bajo «{ $element }»
review-was-under = Estaba bajo «{ $element }»

## What is done with a change.

review-accept = Aceptar
review-reject = Rechazar
review-later = Más tarde
review-previous = Cambio anterior
review-rejected-elsewhere = Un elemento que se eliminó se recupera desde el historial, y una celda, con su tabla.
review-versions = Su historial
review-versions-count = { $count ->
    [one] Una versión
    [many] { $count } de versiones
   *[other] { $count } versiones
}
review-versions-reading = Leyendo su historial…
review-versions-none = No pasó nada entre los dos extremos.
review-versions-failed = No se pudo leer su historial.
review-version-by = { $who }, { $when }
review-accept-up-to = Aceptar hasta aquí
review-use-version = Usar esta versión

## Without the history.

review-no-history = El historial de este documento no se guarda
review-no-history-text = Los cambios se revisan a partir del historial del documento, que dice quién cambió qué, y cuándo. Se guarda desde el momento en que se activa.
review-turn-on = Guardar el historial
review-turn-on-elsewhere = Se activa con el historial del documento.

# Timelines: when elements are, and a document seen along an axis of time.

timeline-title = Línea de tiempo
timeline-view = La línea de tiempo
timeline-settings = La línea de tiempo
timeline-axis = Eje
timeline-axis-dates = Fechas
timeline-axis-units = Unidades propias
timeline-dates-hint = Años, con BC donde haga falta: 431 BC, c. 480 BCE, 1453-05-29; por ahora, los meses y los siglos en inglés: May 1453, 5th century BC.
timeline-unit = Nombre de la unidad
timeline-units-hint = Los tiempos son números de la unidad: Año 12, Día 3, o solo 12. Pueden ser negativos.
timeline-lanes = Carriles
timeline-lanes-given = Cada subelemento directo del elemento a la vista es un carril, hasta que elija. Un carril contiene lo que está colocado en su rama; su propia colocación, si la tiene, es el intervalo del carril.
timeline-lanes-chosen = Los carriles que eligió, en el orden del texto.
timeline-lanes-reset = Otra vez cada subelemento directo del elemento a la vista
timeline-one-lane = Un carril
timeline-each-child = { $count ->
    [one] Su subelemento, un carril
    [many] Cada uno de sus { $count } de subelementos, un carril
   *[other] Cada uno de sus { $count } subelementos, un carril
}
timeline-no-branches = El elemento a la vista aún no tiene nada debajo.
timeline-lanes-by-kind = Carriles por etiqueta
timeline-lanes-by-kind-hint = Cada elemento que tiene la misma etiqueta en un carril propio: cada personaje, cada lugar.
timeline-each-of-kind = Cada uno un carril
timeline-chronology = Añadir una cronología al documento
timeline-chronology-title = Cronología
timeline-chronology-when = Cuándo
timeline-chronology-what = Qué
timeline-chronology-made = Se añadió una cronología al documento
timeline-elsewhere = En otra parte del documento
timeline-elsewhere-chosen = Los carriles están elegidos: lo que no está en ninguno de ellos está aquí. Pulse para elegir los carriles de nuevo.
timeline-ordered = En orden, sin fechas
timeline-unplaced = { $count ->
    [one] Un elemento no se pudo colocar:
    [many] { $count } de elementos no se pudieron colocar:
   *[other] { $count } elementos no se pudieron colocar:
}
timeline-contradiction = no puede estar donde dice que está
# Dragging what is placed, and placing what is not.
timeline-moving = Mover arrastrando
timeline-without = Elementos sin tiempo
timeline-waiting-hint = Sin datación
timeline-unknown = remite a algo no colocado, o a un tiempo que no se puede leer

## Saying when an element is
when-clear = Quitar la datación
when-kind = En un punto, o durante un intervalo
when-point = En un punto
when-span = Durante un intervalo
when-when = Cuándo
when-start = Desde
when-end = Hasta
when-at = En un momento
when-after = Después de un elemento
when-before = Antes de un elemento
when-between = Entre dos elementos
when-during = Durante un elemento
when-time = Tiempo
when-unread = Esto no se puede leer como un tiempo.
when-after-what = Después de
when-before-what = Antes de
when-during-what = Durante
when-choose = Elegir un elemento…
when-approx = Aproximadamente
# A margin either side of a written time, drawn fading away both ways from it.
when-margin = Más o menos
when-margin-unread = Esto no se puede leer como una duración.
when-hint-dates = Se leen años, fechas, meses, siglos y décadas, con BC o BCE donde haga falta; por ahora, los meses y los siglos en inglés. Un año vale por el año entero.
when-hint-units = Los tiempos son números de la unidad de la línea de tiempo, fijada bajo sus carriles. «Año 12» y «12» son lo mismo.
when-bc = a. C.
# $month: 1 to 12; $year: as written.
when-month-of = { $year }, mes { $month }
# How a placement is said beside the element: "after the quarrel, before the embassy";
# $name is the name of the element it is placed by.
when-said-after-name = después de { $name }
when-said-before-name = antes de { $name }
when-said-during-name = durante { $name }
when-said-to = a
when-said-approx = c.

## Fewer words, stage 2 (agent "chrome"): the words of the menus.

when-stamp = Datación…
# The title of the dialog that says when an element is.
when-stamp-title = Datación
timeline-empty-stamp = Aún no hay nada con datación. Elija «Datación…» en el menú de un elemento.

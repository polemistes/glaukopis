# A document as a diagram: the elements on a canvas, their branches and associations.

diagram-map = Diagrama
diagram-idea = Nombre
diagram-new-here = Nuevo elemento aquí
diagram-open-as-map = Entrar
diagram-show-all = Mostrar todo el diagrama
diagram-tidy = Ordenar todo el diagrama
# The keys are shown as keys, where the variables stand.
diagram-hint-empty = { $alt }+{ $enter } añade un elemento tras el seleccionado · { $alt }+{ $shift }+{ $enter }, uno debajo de él · doble clic para escribir
diagram-hint-linking = Haga clic en el elemento con el que asociar, o vaya a él con las flechas y pulse { $enter } · { $esc } para dejarlo
diagram-link-handle = Arrastre hasta otro elemento para asociarlos

## The view

diagram-view = Vista
diagram-zoom-out = Reducir
diagram-zoom-in = Ampliar
diagram-actual-size = Tamaño real
# How large the diagram is shown, in hundredths of its size.
diagram-zoom = { $percent } %

## Copying and pasting elements.

diagram-copied = { $count ->
    [one] Un elemento copiado, con todo lo que tiene debajo
    [many] { $count } de elementos copiados, con todo lo que tienen debajo
   *[other] { $count } elementos copiados, con todo lo que tienen debajo
}
diagram-cut = { $count ->
    [one] Un elemento cortado: se mueve adonde lo pegue
    [many] { $count } de elementos cortados: se mueven adonde los pegue
   *[other] { $count } elementos cortados: se mueven adonde los pegue
}
diagram-paste-here = Pegar aquí
diagram-nothing-copied = Aún no se ha copiado nada
diagram-pasted-elsewhere = Lo copiado es de otro documento, y no se puede pegar aquí

## Fewer words, stage 2 (agent "chrome"): the words of the menus.

# The tooltips of the mark that folds an element in the diagram.
diagram-unfold-sub = Desplegar los subelementos
diagram-fold-sub = Plegar los subelementos

## The diagram as a picture (2026-10-26).

diagram-save-svg = Guardar el diagrama como SVG…
diagram-save-image = Guardar el diagrama como imagen…
diagram-save-svg-title = Guardar el diagrama como SVG
diagram-save-image-title = Guardar el diagrama como imagen
diagram-file-svg = SVG
diagram-file-png = Imagen PNG
# $name is the name of the file.
diagram-saved = El diagrama se guardó como «{ $name }»
diagram-saved-size = El diagrama se guardó como «{ $name }», { $width } × { $height } píxeles
diagram-saved-no-fonts = No se pudieron poner las fuentes en el archivo: se muestra con las fuentes de quien lo abra.
diagram-save-failed = No se pudo guardar el diagrama
diagram-too-large-for-image = El diagrama es demasiado grande para una imagen: guárdelo como SVG.

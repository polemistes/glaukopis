# Figures, formulas and equations in the text, and the cross-references to
# them. See locales/README.md.

## An image in the text, and the panel of what can be said of it.

figures-image = Imagen
figures-width = Ancho
figures-width-third = Un tercio
figures-width-half = La mitad
figures-width-three-quarters = Tres cuartos
figures-width-whole = Entero
figures-shows = Descripción
figures-shows-placeholder = Describa la imagen
figures-another-picture = Otra imagen…
figures-remove = Quitar la imagen
# The switch that gives an image, a table or an equation a caption, and what an empty caption says.
figures-caption = Leyenda
# What a list of figures or of tables has for a caption, instead of what that says.
figures-short-caption = Leyenda breve
# The title of the window in which a picture is chosen among the files of the computer.
figures-choose-picture = Elegir una imagen
# What the files that can be chosen there are called.
figures-picture-files = Imágenes

## The images of the library, as the text reads them.

figures-picture-not-taken = No se pudo añadir la imagen
# It was put where none can be, as in one of two texts side by side.
figures-cannot-stand = Una imagen no puede estar aquí
figures-picture-not-kept = No se pudo guardar la leyenda

## Where a figure, a table or an equation stands.

figures-stands = Se coloca
figures-stands-in-row = junto a otras, en una fila
figures-stands-alone = Otra vez sola
# Said of the choices of where it stands; the kind is figure (an image), table or equation, for a language that words it by the kind.
figures-stands-where = { $kind ->
       *[other] Posición
    }
figures-side-format = Como el tipo de documento
figures-side-left = Izquierda
figures-side-middle = Centro
figures-side-right = Derecha
# What the layout of the document says of where things of a kind stand. The
# flow is none for equations, and for what stands in the middle.
figures-usual = El tipo de documento pone { $kind ->
        [figure] las imágenes
        [table] las tablas
       *[equation] las ecuaciones
    } { $side ->
        [left] a la izquierda
        [right] a la derecha
       *[center] en el centro
    }{ $flow ->
        [around] , con el texto alrededor
        [apart] , separadas del texto
       *[none] {""}
    }.
figures-text = Texto
# The kind as above.
figures-flows-where = { $kind ->
       *[other] Ajuste de texto
    }
figures-flow-format = Como el tipo de documento
figures-flow-around = Fluye alrededor
figures-flow-apart = Queda aparte
figures-beside = Ponerla junto a la anterior

## A formula in the line, and an equation on a line of its own.

figures-formula = Fórmula
figures-equation = Ecuación
# As of an image, figures-cannot-stand.
figures-equation-cannot-stand = Una ecuación no puede estar aquí
figures-formula-field = Fórmula (TeX)
figures-formula-empty = Lo que se escriba se muestra aquí tal como quedará.
figures-formula-hint = Escrita como en TeX. Intro al terminar, Esc para dejarla como estaba.
figures-equation-hint = Escrita como en TeX. Intro al terminar, Mayús+Intro para una línea nueva, Esc para dejarla como estaba.
figures-formula-unread = No se pudo leer la fórmula.
# Where no formula could be made, as when Pandoc is not there: the reason is what the program said.
figures-formula-failed = No se pueden mostrar las fórmulas: { $reason }
# Shown in the text where a formula has nothing written in it yet.
figures-formula-blank = fórmula
figures-equation-blank = Una ecuación

## What can be put into a formula by pressing.

figures-sign-raised = Superíndice
figures-sign-lowered = Subíndice
figures-sign-fraction = Fracción
figures-sign-root = Raíz
figures-sign-sum = Suma
figures-sign-integral = Integral
figures-sign-brackets = Paréntesis grandes
figures-sign-alpha = alfa
figures-sign-beta = beta
figures-sign-gamma = gamma
figures-sign-lambda = lambda
figures-sign-pi = pi
figures-sign-sigma = sigma
figures-sign-less-or-equal = Menor o igual
figures-sign-greater-or-equal = Mayor o igual
figures-sign-not-equal = Distinto
figures-sign-nearly-equal = Aproximadamente igual
figures-sign-times = Por
figures-sign-plus-or-minus = Más o menos
figures-sign-arrow = Flecha
figures-sign-infinity = Infinito
figures-sign-words = Texto
figures-may-break = Se puede partir aquí
figures-may-break-not-here = Una fórmula no se puede partir dentro de una fracción, de unas llaves o de unos paréntesis que crecen.

## Cross-references to a figure, a table, an equation, a part or words in a text.

figures-points-by = Se muestra como
figures-form-full = La palabra y el número
figures-form-number = Solo el número
figures-form-equation = El número tal como está junto a la ecuación
figures-form-its-number = Su número
figures-form-its-name = Su nombre
# Of a figure, a table, an equation and a part: the number of the page that it stands on.
figures-form-page = Su número de página
# Seen in the text where that number is to be printed, since the text has no pages. $what: "Figure 2", or the name of a part.
figures-page-of = página de { $what }
# The same of words in a text that are made a target.
figures-page-of-words = página de «{ $words }»
# The number that a numbering gives a place in the text, where only the pages know which: the name of the numbering, and the words.
figures-number-of-words = { $name } en «{ $words }»
figures-go-to = Ir a lo que remite
figures-pointed-gone = Aquello a lo que remite ya no está en el documento
# The same where it is there, but has no number, which the cross-reference is to show.
figures-pointed-unnumbered = Aquello a lo que esto remite no tiene número
figures-point-elsewhere = Remitir a otra cosa…

## Choosing what a cross-reference refers to.

figures-targets = Elegir a qué remitir
figures-targets-placeholder = Imagen, tabla, ecuación, parte o lugar del texto
figures-targets-search = Buscar a qué se puede remitir
figures-targets-results = Resultados
figures-targets-figures = Imágenes
figures-targets-tables = Tablas
figures-targets-equations = Ecuaciones
figures-targets-parts = Partes del documento
figures-targets-words = Lugares del texto
figures-targets-figure-unsaid = Una imagen sin leyenda
figures-targets-table-unsaid = Una tabla sin leyenda
figures-targets-no-match = Sin resultados
figures-targets-none = Aún no hay nada a lo que remitir: ninguna imagen, ninguna tabla, ninguna ecuación numerada, ninguna parte con nombre, ninguna palabra marcada como destino.
# A box to tick: what is chosen is referred to by the number of the page it stands on.
figures-targets-by-page = Por su número de página

## Fields: names and numbers in a text that follow what they say. These are the
## names of what there is to choose among, and stand in the text where what a
## field says is known only on the pages.

figures-field-page = Número de página
figures-field-pages = Total de páginas
figures-field-title = Título
figures-field-subtitle = Subtítulo
figures-field-author = Autor
figures-field-date = Fecha
figures-field-place = Lugar
figures-field-affiliation = Afiliación
figures-field-email = Correo electrónico
figures-field-publisher = Editorial
figures-field-edition = Edición
figures-field-isbn = ISBN
figures-field-doi = DOI
figures-field-next = Página del marco siguiente
figures-field-previous = Página del marco anterior
# The first and the last page that the notes at the end which stand on this page are called on: 12–30.
figures-field-notes = Páginas de las notas
# A number of its own for each label: how many there have been by now with the same words before it.
figures-field-count = Número correlativo
# The name and the number of an element of a level, by what the document calls the level: Chapter name, Scene number.
figures-field-level-name = Nombre de { $level }
figures-field-level-number = Número de { $level }
# What a level is called there in a document that has none: by how deep the element stands.
figures-field-deep = Nivel { $level }
# Of an element, where the field says of none which it is.
figures-field-name = Nombre
figures-field-number = Número
# Over how a count can be written: 1, i, a.
figures-field-written = Escrito como
# Which field it is, in the menu of a field in the text.
figures-field-shows = Muestra
# In the menu of a field: the words before it and after it, which are printed only where the field says something.
figures-field-words = Antes y después…
# The title of the window for them. $field is what the field is called: Date.
figures-field-words-of = Antes y después de { $field }
figures-field-before = Antes
figures-field-after = Después

## Shown by the stylesheet, where the page has no element for the words.

figures-picture-absent = La imagen no está en este dispositivo
# A picture that is on this computer and could not be read: the reason is what the reading said.
figures-picture-unread = No se pudo leer la imagen: { $reason }

# A simple image editor (docs/plans/a-simple-image-editor.md): the versions of a figure's image.
figures-versions = Versiones
# The size of a version, after its name in the menu.
figures-version-size = { $width } × { $height }

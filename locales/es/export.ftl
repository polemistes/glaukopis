# The export of a document as a file, and its printing, in English. See locales/README.md.

# The name of an exported file, where the element has no name.
export-file-name = documento
export-title = Exportar
export-kind = Tipo de archivo
export-pdf-about = Como se imprime
export-docx-about = Lo que piden la mayoría de las editoriales y revistas
export-odt-about = Para LibreOffice Writer y otros
export-latex-about = Para componerlo con LuaLaTeX o XeLaTeX
export-markdown-about = Texto sin formato, con las citas como claves
export-html = Página web
export-html-about = Un solo archivo, para leerlo en un navegador
export-epub = Libro electrónico
export-epub-about = EPUB, para lectores electrónicos y las aplicaciones que los leen; el lector compone el texto
export-biblatex = Conservar las citas como comandos de BibLaTeX
export-biblatex-hint = Las referencias se escriben en un archivo .bib junto al documento. El estilo de citas es entonces el de BibLaTeX más parecido al elegido.

## What of the pages goes into a file for Word or Writer, a row for each thing.

export-look = Aspecto
export-as-design = Como el diseño
# Every style by its name, and nothing said of how it looks.
export-plain = Sencillo
export-page = Tamaño de página y márgenes
export-as-pages = Como en las páginas
export-not-said = Sin indicar
export-edges = Cabecera y pie
export-none = Ninguno
export-breaks = Saltos de página
export-columns = Columnas
export-columns-one = Una
export-fields = Campos
export-as-fields = Como campos
export-as-words = Como palabras
export-notes = Notas al margen
export-as-footnotes = Como notas al pie
export-in-frames = En marcos
# What boxes show on the pages that the text does not hold.
export-boxes = Marcos
# Each in a frame, by the paragraph that it stood nearest to.
export-boxes-near = Cerca del texto
# Each as paragraphs of the text.
export-boxes-text = En el texto
export-annotations = Anotaciones
export-left-out = Se dejan fuera
export-in-line = En la línea
# The lines are counted by the program that opens the file.
export-counted-word = Números de línea de Word
export-counted-writer = Números de línea de Writer
# Where a number or an annotation stands in its line, and what parts it from the words.
export-place-in-line = Lugar en la línea
export-before = Antes
export-after = Después
export-set-off = Separado por
export-tab = Tabulación
export-spaces = { $count ->
    [one] 1 espacio
    [many] { $count } de espacios
   *[other] { $count } espacios
}
# The choices saved under a name, one for each who receives files.
export-set = Conjunto de elecciones
export-set-none = Conjuntos
export-set-save = Guardar como…
export-set-name = Nombre

# The title of the window where the file is named; the kind is PDF, Word, and so on.
export-as = Exportar como { $kind }
export-run = Exportar…
export-working = Haciendo el documento…
export-failed = No se pudo hacer el documento.
export-stop = Detener
export-stopped = Se detuvo la creación del documento. No se escribió ningún archivo.
# Under the name of the file that was made: another file made with it.
export-also = con { $file }
export-missing = { $count ->
    [one] Una obra citada no se encontró, y está marcada en el texto.
    [many] { $count } de obras citadas no se encontraron, y están marcadas en el texto.
   *[other] { $count } obras citadas no se encontraron, y están marcadas en el texto.
}
export-show-in-folder = Mostrar en la carpeta
export-open-failed = No se pudo abrir el archivo
export-folder-failed = No se pudo abrir la carpeta
export-another = Exportar otro
# Told while the pages are fetched for printing, before the system's dialog opens.
export-print-preparing = { $count ->
    [one] Preparando una página para imprimir…
    [many] Preparando { $count } de páginas para imprimir…
   *[other] Preparando { $count } páginas para imprimir…
}
export-print-failed = No se pudieron imprimir las páginas

# What a PDF is made for, asked where it is exported. Three to choose from:
export-pdf-for = Hecho para
# to be read on a screen and printed on one's own printer;
export-pdf-screen = Pantalla
# to be printed on a printing press, in its inks;
export-pdf-press = Imprenta
# to be kept in an archive, unchanged for years.
export-pdf-archive = Conservación a largo plazo
# The printing press a PDF is made for: each by what it prints on, with the name of its standard after it in brackets.
export-press = Imprenta
# Offset on coated paper, the usual in Europe.
export-press-coated = Papel estucado
export-press-coated-older = Papel estucado, norma anterior
export-press-uncoated = Papel no estucado
export-press-uncoated-older = Papel no estucado, norma anterior
export-press-yellowish = Papel amarillento no estucado
# Web offset, a press that prints from a roll, as magazines are printed.
export-press-web = Offset rotativo, papel estucado
export-press-lightweight = Offset rotativo, papel estucado ligero
# Rotogravure on supercalendered paper, as magazines are printed.
export-press-supercalendered = Huecograbado, papel de revista
export-press-newsprint = Papel de periódico
export-press-newsprint-america = Papel de periódico, América del Norte
export-press-coated-america = Papel estucado, América del Norte
export-press-web-america = Offset rotativo, América del Norte
export-press-web-america-lower = Offset rotativo, calidad inferior, América del Norte
# Over the presses that come with Glaukopis, where profiles of presses have been added.
export-press-included = Con Glaukopis
# Over the profiles of presses the writer added, which the document carries.
export-press-added = Añadidos
# A profile is the file in which a printer says how their press prints.
export-press-add = Añadir un perfil…
export-press-add-title = Añadir el perfil de una imprenta
# The kind of file in the dialog that asks for one.
export-press-filter = Perfiles de color
export-press-add-failed = No se pudo añadir el perfil.
export-marks-cut = Marcas de corte
export-marks-folds = Marcas de plegado
export-black-over = Sobreimprimir el negro
# $mm: how far, in millimetres, as the design of the pages has it.
export-past = Sangrado: { $mm } mm
export-past-none = Sin sangrado
export-lacks-looking = Examinando las páginas…
export-lacks-failed = No se pudieron examinar las páginas.
# What a document lacks for a press, a line each, beginning with the pages it is on; $pages: their numbers, "4, 7–9".
export-lack-pages = { $count ->
    [one] Página { $pages }
    [many] Páginas { $pages }
   *[other] Páginas { $pages }
}
# $pages: "Page 4"; $name: the name of the picture's file; $dots: how many dots to an inch it is printed with; $asked: how many a press asks for.
export-lack-not-sharp = { $pages }: una imagen, { $name }, tiene { $dots } puntos por pulgada, y una imprenta pide { $asked }.
export-lack-not-sharp-nameless = { $pages }: una imagen tiene { $dots } puntos por pulgada, y una imprenta pide { $asked }.
# $sides: the edges it reaches, "the foot", "the top, the left side".
export-lack-edge = { $pages }: algo llega hasta { $sides } de la página, donde no hay sangrado.
export-lack-edge-nowhere = { $pages }: algo llega hasta { $sides } de la página, y las páginas no tienen sangrado.
# Words stand past an edge of the page where it is cut, or nearer to it than $mm millimetres; $sides as above.
export-lack-words = { $pages }: hay palabras a menos de { $mm } mm de { $sides } de la página, por donde se corta, y podrían quedar cortadas.
# A box of the pages that has no room for all that is in it, a line each, said before a document is printed or written as a PDF; $page: the page's number as it is printed; $name: the element in the box, or that a picture, a table or a formula is written in.
export-short-element = Página { $page }: el marco de «{ $name }» no muestra todo su texto.
export-short-element-things = Página { $page }: el marco de «{ $name }» no muestra todo lo que contiene.
# $kind: what the box has: table, formula or picture.
export-short-figure = Página { $page }: { $kind ->
    [table] una tabla
    [formula] una fórmula
   *[picture] una imagen
} de «{ $name }» no cabe en su marco.
export-short-figure-nameless = Página { $page }: { $kind ->
    [table] una tabla
    [formula] una fórmula
   *[picture] una imagen
} no cabe en su marco.
export-short-box = Página { $page }: un marco no muestra todo lo que contiene.
# Something of the running text that has no room on any page and stands past its foot, or a table turned on its side past the side of the page; $kind: table, formula, picture or text; $name: the element it is written in.
export-short-past = Página { $page }: { $kind ->
    [table] una tabla
    [formula] una fórmula
    [picture] una imagen
   *[text] texto
} de «{ $name }» sobrepasa el pie de la página.
export-short-past-nameless = Página { $page }: { $kind ->
    [table] una tabla
    [formula] una fórmula
    [picture] una imagen
   *[text] texto
} sobrepasa el pie de la página.
export-short-past-turned = Página { $page }: una tabla girada de «{ $name }» sobrepasa el lado de la página.
export-short-past-turned-nameless = Página { $page }: una tabla girada sobrepasa el lado de la página.
# Of an equation that is wider than the box it stands in, and is not to be made smaller.
export-short-past-wide = Página { $page }: una ecuación de «{ $name }» es más ancha que su marco, y sobrepasa su lado.
export-short-past-wide-nameless = Página { $page }: una ecuación es más ancha que su marco, y sobrepasa su lado.
# Asked before a document is printed where boxes do not show all that is in them; what is left out is not printed.
export-short-title = No se imprime todo
export-short-print = Imprimir de todos modos
export-side-top = el borde superior
export-side-foot = el pie
export-side-left = el lado izquierdo
export-side-right = el lado derecho
# The edge away from the spine, of a page that faces another.
export-side-outer = el lado exterior

# A booklet: the pages two to a sheet on both sides, in the order in which the sheets are folded once, one inside the
# other, and stapled through the fold. Printed on one's own printer from More of the bar of a side, and made as a PDF.
# The fourth thing a PDF is made for: a booklet, to be printed elsewhere.
export-pdf-booklet = Cuadernillo
# Under it, where a PDF is made for a booklet.
export-pdf-booklet-sides = Imprímalo por las dos caras, volteando por el borde corto.
export-booklet-title = Imprimir como cuadernillo
export-booklet-paper = Papel
# A paper of the printer's that has no name, by its size; $width and $height in millimetres.
export-booklet-paper-size = { $width } × { $height } mm
# The pages of the inner sheets moved towards the fold, by the thickness of the sheets round them.
export-booklet-move = Mover las páginas interiores hacia el pliegue
# Under it: when that is needed. A booklet that is not cut needs nothing moved.
export-booklet-move-when = Para un cuadernillo que se corta después de graparlo.
# How the paper's thickness is said: the field beside it is its weight, or its thickness.
export-booklet-by = Indicar por
export-booklet-weight = Gramaje
export-booklet-thickness = Grosor
# Grams a square metre, as a pack of paper says its weight.
export-booklet-grams = g/m²
export-booklet-setting = Componiendo las páginas…
export-booklet-failed = No se pudieron componer las páginas.
# What the booklet comes to.
export-booklet-sheets = { $sheets ->
    [one] { $pages ->
        [one] Una página en una hoja
        [many] { $pages } de páginas en una hoja
       *[other] { $pages } páginas en una hoja
    }
    [many] { $pages } páginas en { $sheets } de hojas
   *[other] { $pages } páginas en { $sheets } hojas
}
# $percent: how large the pages are printed, of their own size.
export-booklet-smaller = Las páginas se reducen al { $percent } % de su tamaño, para que quepan en media hoja.
export-booklet-empty = { $count ->
    [one] Una página en blanco al final.
    [many] { $count } de páginas en blanco al final.
   *[other] { $count } páginas en blanco al final.
}
# $mm: how far, in millimetres; the pages of the sheets further out are moved less.
export-booklet-moved = Las páginas más interiores se mueven { $mm } mm hacia el pliegue.
export-booklet-printer = La impresora imprime
export-booklet-printer-both = Por las dos caras
export-booklet-printer-one = Por una cara
# Said before the system's dialog opens, where the printer prints on both sides.
export-booklet-both-sides = En el diálogo de la impresora, imprima por las dos caras, volteando por el borde corto.
export-booklet-fronts-first = Primero se imprimen las caras delanteras de las hojas, y después las traseras.
export-booklet-print = Imprimir…
# Between the fronts and the backs, on a printer that prints on one side.
export-booklet-turn = Las caras delanteras están impresas. Dé la vuelta a la pila y póngala otra vez en la impresora.
export-booklet-print-backs = Imprimir las caras traseras…

# Text read from PDFs and pictures by Tesseract: in the dialog of files
# brought in, in the files of a reference, in the store of pictures, and in
# the settings. See locales/README.md.

## Reading

ocr-filter = PDF e imágenes
ocr-no-tesseract = Tesseract, que lee el texto de las imágenes, no está instalado o no se encontró. Instálelo con el gestor de paquetes de su sistema, con los datos de los idiomas que lee (en Arch: tesseract y tesseract-data-eng, tesseract-data-spa, etc.), o indique en los ajustes dónde está.
ocr-failed = No se pudo leer el texto.
ocr-looking = Examinando { $file }…
ocr-about-picture = El texto se lee de la imagen.
# Where the pages of a PDF are pictures of too few dots to the inch to be read well.
ocr-low-resolution = Las páginas son imágenes de { $dpi } puntos por pulgada: demasiado pocos para que sus letras se lean bien, se elija lo que se elija.
ocr-low-resolution-text = Leerlas de nuevo no mejorará el texto que tiene el PDF.

ocr-trying = Leyendo la página { $page }…
ocr-tried-nothing = No se leyó ningún texto en la página { $label }.
ocr-tried-blocks = { $count ->
    [one] Mostrar el bloque de texto
    [many] Mostrar los { $count } de bloques de texto
   *[other] Mostrar los { $count } bloques de texto
}
ocr-tried-blocks-hint = Los bloques de texto que encontró Tesseract, numerados en el orden en que los lee. Dos columnas tomadas por una, o unas notas tomadas por texto, se leen en un orden equivocado: otra disposición puede separarlas.

ocr-read = Leer el texto
ocr-read-pages = { $count ->
    [one] Leer una página
    [many] Leer { $count } de páginas
   *[other] Leer { $count } páginas
}
ocr-read-text-pages = Tomar las páginas que tienen texto
ocr-take-text = Tomar el texto
ocr-reading = Leyendo { $file }…
ocr-reading-pages = { $done } de { $total } páginas leídas
ocr-reading-hint = Una página lleva unos segundos.

## How the text is read: what to try when a reading goes badly

ocr-how-dpi = Resolución (ppp)
ocr-how-layout = Disposición de la página
ocr-how-layout-auto = Automática
ocr-how-layout-column = Una columna
ocr-how-layout-block = Un bloque de texto
ocr-how-layout-sparse = Texto disperso
ocr-how-contrast = Blanco y negro
ocr-how-hint = Qué probar cuando una lectura sale mal: más resolución para letra pequeña, una columna donde las columnas se mezclan, un bloque de texto para un solo párrafo, y blanco y negro para una impresión tenue o desigual.

## The languages of the text

ocr-languages = Idiomas del texto
ocr-languages-hint = El más probable primero. Cada uno más hace la lectura más lenta, y no siempre mejor.
ocr-language-add = Añadir un idioma…
ocr-language-remove = Quitar { $language }
# A script rather than a language: "Latin script".
ocr-language-script = Escritura { $script }
ocr-language-fraktur = { $language }, fraktur
ocr-language-old = { $language }, antiguo
ocr-language-vertical = { $language }, vertical

## A PDF of the library made searchable

ocr-searchable-button = Hacer buscable…
ocr-searchable-title = Hacer buscable el PDF
ocr-searchable-damaged = El PDF no se pudo desmontar para cambiarlo: puede estar dañado. Su texto sí se puede traer a un documento como elementos.
ocr-searchable-make = Hacer buscable
ocr-searchable-done = { $count ->
    [one] El PDF es buscable: se leyó una página
    [many] El PDF es buscable: se leyeron { $count } de páginas
   *[other] El PDF es buscable: se leyeron { $count } páginas
}
ocr-searchable-failed = { $count ->
    [one] Una página no se pudo leer.
    [many] { $count } de páginas no se pudieron leer.
   *[other] { $count } páginas no se pudieron leer.
}
ocr-searchable-poorly = { $count ->
    [one] Una página se leyó mal: { $pages }.
    [many] { $count } de páginas se leyeron mal: { $pages }.
   *[other] { $count } páginas se leyeron mal: { $pages }.
} Pruebe una página con otro idioma, o con el modelo Fraktur para la letra gótica.

## A PDF of the library read into a document, as a tree of elements

ocr-map-title = Importar su texto
ocr-map-into = En el documento
ocr-map-new-project = Un documento nuevo, con el mismo nombre
ocr-map-make = Importar
ocr-map-making = Importando…
ocr-map-failed = No se pudieron crear los elementos.

## The text of a picture of the store

ocr-picture-title = El texto de la imagen
ocr-picture-empty = No se encontró texto en la imagen.
ocr-picture-copy = Copiar
ocr-picture-copied = El texto está copiado
ocr-picture-copy-failed = No se pudo copiar el texto
ocr-picture-map = Hacer un elemento con él

## Tesseract in the settings

ocr-settings-looking = Buscando…
ocr-settings-missing = No se encontró. Hace falta para leer el texto de escaneos e imágenes. Instale tesseract con el gestor de paquetes de su sistema, con los datos de los idiomas que lee (en Arch, tesseract-data-eng para el inglés, tesseract-data-spa para el español, tesseract-data-grc para el griego antiguo, …), o indique abajo dónde está.
# The Tesseract found is made for a newer macOS than this Mac has, and is not used. $least is a version of macOS: 14.8.
ocr-settings-needs-newer-system = El Tesseract encontrado necesita macOS { $least } o posterior. Solo hace falta para leer el texto de escaneos e imágenes.
ocr-settings-by-itself = Encontrado automáticamente
ocr-settings-where = Ubicación de Tesseract
ocr-settings-look-failed = No se pudo buscar Tesseract
ocr-settings-title = Reconocimiento óptico de caracteres (OCR)
ocr-settings-has-none = No tiene los datos de ningún idioma: importe los de alguno abajo, o instálelos con el gestor de paquetes de su sistema, como tesseract-data-eng.
ocr-settings-first = Idioma o idiomas predeterminados del OCR
ocr-settings-how = Ajustes predeterminados del OCR
ocr-settings-languages = Idiomas del OCR
ocr-settings-languages-hint = Glaukopis usa Tesseract para el OCR. Los archivos de idioma que importe aquí se usarán en lugar de los que tenga instalados en su sistema.
ocr-source-system = Sistema
ocr-source-imported = Importado
ocr-settings-not-found = No se encontró Tesseract. Indique dónde está en Programas, más abajo.

## What becomes of the text a PDF has (the same in every dialog that reads one).

ocr-text-title = Texto del PDF

## What is found of the text a PDF has, and what can be done with it (ADR 0044).

ocr-text-scheme-greek-names = El griego está guardado como los nombres de los glifos de { $fonts }, y se puede convertir en letras griegas.
ocr-text-scheme-expert-names = Las versalitas y las cifras de estilo antiguo de { $fonts } están guardadas por su nombre, y se pueden convertir en sus letras y cifras.
ocr-text-scheme-beta-code = El griego está escrito en Beta Code, y se puede convertir en letras griegas.
ocr-text-page = Página { $label }
ocr-text-page-none = No hay texto en esta página: se lee de una imagen de ella.
ocr-text-rest-failed = No se pudieron leer las páginas siguientes a estas.
ocr-searchable-make-readable = Hacer legible
ocr-searchable-readable-done = { $count ->
    [one] El texto del PDF ya es legible: a una fuente se le dieron sus letras
    [many] El texto del PDF ya es legible: a { $count } de fuentes se les dieron sus letras
   *[other] El texto del PDF ya es legible: a { $count } fuentes se les dieron sus letras
}

## The shape of the pages, and scripts whose letters look alike (ADR 0045).

ocr-shape = Conservar la forma de las páginas
ocr-shape-hint = Los encabezados, las líneas conservadas como líneas y los números del margen, sin los titulillos. Si se desactiva, las páginas se vuelven párrafos corrientes.
# How a PDF read with its shape kept becomes elements: the PDF's own tree, or an element for each page.
ocr-structure = Elementos
ocr-structure-headings = Por sus encabezados
ocr-page-marks = Marcar dónde empieza cada página
ocr-page-marks-hint = El número de la página, donde empezaba.
# What is made of a PDF that was read, asked after the reading: the same reading made anew.
ocr-made-title = Estructura
ocr-made-headings = { $count ->
    [0] No se encontraron encabezados
    [one] Por su único encabezado
    [many] Por sus { $count } de encabezados
   *[other] Por sus { $count } encabezados
}
ocr-made-pages = { $count ->
    [one] Por su única página
    [many] Por sus { $count } de páginas
   *[other] Por sus { $count } páginas
}
ocr-made-failed = No se pudieron crear de nuevo los elementos
# The outline shown before a PDF read by its headings is made into elements.
ocr-outline-title = Vista previa
ocr-outline-all = Mostrar los { $count }

# The styles of text that recur beside the body, shown after the reading, for the writer to say what each is.
ocr-styles-title = Estilos encontrados
ocr-styles-about = { $count ->
    [one] Un estilo de texto se repite además del cuerpo. Diga qué es, o déjelo como texto.
    [many] { $count } de estilos de texto se repiten además del cuerpo. Diga qué es cada uno, o déjelos como texto.
   *[other] { $count } estilos de texto se repiten además del cuerpo. Diga qué es cada uno, o déjelos como texto.
}
# How often a style found occurs: "12 times on 9 pages".
ocr-styles-often = { $count ->
    [one] Una vez
    [many] { $count } de veces
   *[other] { $count } veces
} en { $pages ->
    [one] una página
    [many] { $pages } de páginas
   *[other] { $pages } páginas
}
ocr-styles-own = Un tipo propio…
ocr-styles-own-name = Nombre del tipo
# The first guess of the name of a kind of your own: the look of the style in words, put together as "{ $look } text", "Smaller italic text", "Indented text", or for lines kept as lines, "{ $look } lines kept", "Lines kept". $kept is yes for lines kept, where a language bends the words of the look by it.
ocr-style-guess = { $kept ->
    [yes] Líneas conservadas { $look }
   *[other] Texto { $look }
}
ocr-style-indented = { $kept ->
   *[other] con sangría
}
ocr-style-smaller = { $kept ->
    [yes] más pequeñas
   *[other] más pequeño
}
ocr-style-larger = { $kept ->
   *[other] más grande
}
ocr-style-bold = { $kept ->
   *[other] en negrita
}
ocr-style-italic = { $kept ->
   *[other] en cursiva
}
# A style that differs from the body only by its font.
ocr-style-family = Texto en { $family }
ocr-style-other = Otro texto
# A script among the languages chosen, as it stands in the warning below: "the Greek script is read together with the Latin".
ocr-script = { $script ->
    [Greek] griego
    [Cyrillic] cirílico
   *[Latin] latino
}
# $alike: the letters that look alike, in pairs, the first script's first: "ϲ c, ο o, ν v".
ocr-languages-scripts-alike = El alfabeto { $a } se lee junto con el { $b }: las letras que se parecen en ambos ({ $alike }) se leen a menudo como la otra, y salen mal palabras enteras. Para un solo alfabeto, quite los demás idiomas.

## The strip of the pages of a PDF, drawn small, to choose a page from.

ocr-strip = Las páginas
ocr-strip-page = Página { $number }
# A page that could not be drawn, where nothing more is said of why.
ocr-strip-page-failed = Sin dibujar
# $from and $to: the first and the last of the pages, counted from one, that were to be drawn together.
ocr-strip-failed = Las páginas { $from }–{ $to } no se pudieron dibujar.

# The panes of the workbench: the picture of the page in view, the text the
# PDF has for it, what Tesseract read of it with the page's trials, and the
# column of the reading settings beside them. The panes' titles and their
# lines on a page without text are ocr-text-page, ocr-text-title and
# ocr-text-page-none above; the blocks drawn on the picture, ocr-tried-blocks.

ocr-settings-heading = Ajustes del OCR
# The button under the reading settings: the page in view is read with them.
ocr-settings-try = Probar la página { $page }
# A trial's settings said in a line, where no language was chosen: Tesseract then reads English.
ocr-settings-said-no-language = Inglés (predeterminado)
# A trial's settings said in a line, where the page was made black and white before it was read.
ocr-settings-said-contrast = B/N
# How large the picture of the page is shown: the whole page in the pane, or its own size, or twice that.
ocr-picture-size = Tamaño de la imagen
ocr-picture-fit = Ajustar
ocr-picture-actual = 100 %
ocr-picture-double = 200 %
# The alternative text of the picture of the page in view.
ocr-picture-alt = Página { $label }
ocr-pane-translated = Descodificar los nombres de los glifos
ocr-pane-sound = Se lee como texto
ocr-pane-poor = Texto ilegible
ocr-pane-tesseract = Texto del OCR
ocr-pane-try-hint = Pulse «Probar la página { $page }» para leer esta página con los ajustes de al lado.
# How sure Tesseract was of a page tried, in one line: "Page 40: Low confidence (73%) · 89 of 251 words unsure". Low is under 80, good up to 89, high from 90.
ocr-tried-page = Página { $label }:
ocr-confidence-low = Confianza baja ({ $confidence } %)
ocr-confidence-good = Confianza buena ({ $confidence } %)
ocr-confidence-high = Confianza alta ({ $confidence } %)
ocr-tried-unsure = { $unsure ->
    [0] ninguna palabra dudosa
   *[other] { $unsure } de { $words } palabras dudosas
}
ocr-tried-low-hint = Menos del 80 %: pruebe otro idioma, el modelo Fraktur para la letra gótica u otra disposición.
# The tooltip of a word Tesseract was unsure of.
ocr-pane-unsure-word = Leída con una confianza del { $confidence } %
# Said after the line over the settings, where the pages selected are read in different ways: a change holds for all of them.
ocr-settings-scope-differ = (leídas de maneras distintas)
# Over the list of the page's trials, each said by the settings it was read with.
ocr-trials = Probada con
ocr-trial-confidence = { $confidence } %
ocr-trial-nothing = No se leyó nada
ocr-trial-use = Usar estos ajustes

# The pages of the workbench

# The line over the strip of pages says what each page gets: the text the PDF has, or what Tesseract reads.
ocr-pages-said-pdf = { $pages ->
    [one] La página toma el texto que tiene el PDF.
    [many] Todas las páginas, { $pages }, toman el texto que tiene el PDF.
   *[other] Las { $pages } páginas toman el texto que tiene el PDF.
}
ocr-pages-said-read = { $pages ->
    [one] La página se lee con Tesseract.
    [many] Todas las páginas, { $pages }, se leen con Tesseract.
   *[other] Las { $pages } páginas se leen con Tesseract.
}
ocr-pages-said-both = { $pdf ->
    [one] Una página toma el texto que tiene el PDF;
    [many] { $pdf } de páginas toman el texto que tiene el PDF;
   *[other] { $pdf } páginas toman el texto que tiene el PDF;
} { $read ->
    [one] una se lee con Tesseract.
    [many] { $read } se leen con Tesseract.
   *[other] { $read } se leen con Tesseract.
}
# Where Tesseract is not installed, and pages are to be read.
ocr-pages-said-unreadable = { $pages ->
    [one] La página no se puede leer: Tesseract no está instalado.
    [many] No se puede leer ninguna de las páginas, { $pages }: Tesseract no está instalado.
   *[other] No se puede leer ninguna de las { $pages } páginas: Tesseract no está instalado.
}
ocr-pages-said-both-unreadable = { $pdf ->
    [one] Una página toma el texto que tiene el PDF;
    [many] { $pdf } de páginas toman el texto que tiene el PDF;
   *[other] { $pdf } páginas toman el texto que tiene el PDF;
} { $read ->
    [one] una no se puede leer sin Tesseract.
    [many] { $read } no se pueden leer sin Tesseract.
   *[other] { $read } no se pueden leer sin Tesseract.
}
ocr-pages-said-picture = El texto se lee de la imagen.
ocr-pages-said-picture-unreadable = El texto de la imagen no se puede leer sin Tesseract.
# What the actions beside it hold for: every page, or those selected ($pages: "pages 39–120", as ocr-pages-selection says them).
ocr-pages-scope-all = { $pages ->
    [one] Para la página
    [many] Para todas las páginas, { $pages }
   *[other] Para las { $pages } páginas
}
ocr-pages-scope = Para { $pages }
# Pages selected, as they stand in a sentence: "page 280", "pages 3–5, 9".
ocr-pages-selection = { $count ->
    [one] la página { $pages }
    [many] las páginas { $pages }
   *[other] las páginas { $pages }
}
ocr-pages-all = Todas las páginas
ocr-pages-pdf = El texto del PDF
ocr-pages-pdf-hint = Estas páginas toman el texto que tiene el PDF. Las páginas sin texto se leen de todos modos.
ocr-pages-read = Leer con Tesseract
ocr-pages-read-hint = Estas páginas se leen de nuevo a partir de imágenes de ellas, tengan el texto que tengan.
ocr-pages-decide = Decidir por la calidad del texto
ocr-pages-decide-hint = Página por página: se toma el texto que se lee como texto; el que no, y las páginas sin texto, se leen.

# The mark in the corner of a page in the strip, saying what it gets.
ocr-strip-source-pdf = PDF
ocr-strip-source-read = Lectura
ocr-strip-source-pdf-hint = Toma el texto que tiene el PDF.
ocr-strip-source-read-hint = Se lee con Tesseract.
ocr-strip-poor = Texto ilegible
# The band over a stretch of pages read alike: its languages, the resolution where it is not 300, the layout where it is told, and black and white.
ocr-strip-band-none = Inglés (predeterminado)
ocr-strip-band-dpi = { $dpi } ppp
# Black and white, in short.
ocr-strip-band-contrast = B/N
ocr-strip-band-hint = { $count ->
    [one] Página { $from }: { $said }
    [many] Páginas { $from }–{ $to }: { $said }
   *[other] Páginas { $from }–{ $to }: { $said }
}

# The summary of a reading, as the dialog opens: what the file is, said in parts joined by commas.
ocr-summary-pages = { $pages ->
    [one] Una página
    [many] { $pages } de páginas
   *[other] { $pages } páginas
}
ocr-summary-scanned = escaneado a { $dpi } ppp
ocr-summary-no-text = { $pages ->
    [one] sin texto propio
    [many] sin texto propio
   *[other] sin texto propio
}
ocr-summary-text-all = { $pages ->
    [one] con texto propio
    [many] todas con texto propio
   *[other] todas con texto propio
}
ocr-summary-text-some = { $with ->
    [one] una de ellas con texto propio
    [many] { $with } de ellas con texto propio
   *[other] { $with } de ellas con texto propio
}
ocr-summary-poor = { $poor ->
    [one] una de las cuales no se lee como texto
    [many] { $poor } de las cuales no se leen como texto
   *[other] { $poor } de las cuales no se leen como texto
}
ocr-summary-poor-all = que no se lee como texto
# Over the choice of what every page takes.
ocr-summary-whole = Origen del texto
ocr-summary-mixed = Elegido página por página. Lo que se elija aquí vale de nuevo para todas las páginas.
# Under the reading settings, where no page is to be read with Tesseract.
ocr-summary-idle = Ninguna página se lee con Tesseract.
ocr-summary-pages-open = Ver las páginas y probarlas…
ocr-summary-picture-open = Probarla…
ocr-summary-back = Volver al resumen

## The settings in plain words, stage 1: the Fraktur models named by the languages they were trained on.

# Tesseract's Fraktur model, among the languages of the text: named for the type it reads, then for the language it was trained on.
ocr-language-fraktur-german = Fraktur (letra gótica), alemán
# Glaukopis's own Fraktur model: Tesseract's, taught æ, ø and å on Norwegian books; it reads Danish as well.
ocr-language-fraktur-norwegian = Fraktur (letra gótica), noruego y danés
# Under the languages of the text, where a model of Gothic type is installed and neither Norwegian nor Danish is chosen.
ocr-languages-fraktur-hint = Los libros en letra gótica, como lo eran a menudo los noruegos, daneses, suecos y alemanes antes de 1900 aproximadamente, se leen con Fraktur (letra gótica), alemán, elegido en primer lugar o solo, sea cual sea su idioma. No conoce æ, ø ni å; los libros noruegos y daneses se leen con Fraktur (letra gótica), noruego y danés, que sí las conoce.
# The same, where Norwegian or Danish is chosen.
ocr-languages-fraktur-hint-dan = Los libros noruegos y daneses en letra gótica, como lo eran muchos antes de 1900 aproximadamente, se leen con Fraktur (letra gótica), noruego y danés, elegido en primer lugar o solo, sean cuales sean los demás idiomas: conoce æ, ø y å, que el alemán no conoce.

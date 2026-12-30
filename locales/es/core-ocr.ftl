# What the core says of text read from PDFs and pictures, in English.
# See locales/README.md.

## What a file is.

ocr-kind-pdf = PDF
ocr-numbers-of-lines = Líneas
ocr-numbers-of-pages = Páginas
ocr-no-headings = No se encontró ningún encabezado: los elementos son las páginas.
ocr-kind-picture = Imagen

## When text cannot be read.

ocr-stopped = Se detuvo la lectura.
ocr-no-language = Tesseract no tiene datos para el idioma «{ $language }».
ocr-no-languages = Tesseract no tiene datos para ningún idioma. Importe uno en Ajustes › Programas, o instálelo con el gestor de paquetes de su sistema, como tesseract-data-eng en Arch.
ocr-not-pdf = «{ $file }» no es un PDF.
ocr-no-pages = «{ $file }» no tiene páginas.
ocr-locked = «{ $file }» está protegido con contraseña, y sus páginas no se pueden dibujar.
ocr-unreadable = «{ $file }» no se pudo leer como PDF. Puede estar dañado.
ocr-page-not-drawn = No se pudo dibujar la página { $page }.
ocr-no-such-page = El PDF no tiene página { $page }: tiene { $pages }.
ocr-reading-gone = La lectura ya no se conserva: lea el archivo de nuevo.
ocr-picture-unreadable = No se pudo leer la imagen: { $message }
ocr-not-made = Tesseract no hizo { $path }.
ocr-not-made-said = Tesseract no hizo { $path }. Dijo: { $message }
ocr-drawing = Un dibujo (SVG) no tiene dentro ninguna imagen de la que leer texto.
ocr-child-time = La lectura de «{ $file }» tardó más de lo permitido, y se detuvo. El archivo puede estar dañado, o hecho de un modo que no se puede leer.
ocr-child-memory = La lectura de «{ $file }» ocupó más memoria de la permitida, y se detuvo. El archivo puede estar dañado, o hecho de un modo que no se puede leer.
ocr-child-failed = No se pudo leer «{ $file }»: { $message }
ocr-child-not-started = No se pudo leer «{ $file }», porque no se pudo iniciar un proceso en que leerlo: { $message }

## Making a PDF searchable.

ocr-searchable-locked = El PDF está protegido, y no se puede hacer buscable. Su texto sí se puede traer a un documento como elementos.
ocr-searchable-unreadable = El PDF no se pudo hacer buscable: { $message }
ocr-not-whole = lo que se hizo no se volvió a leer entero, y no se conservó.

## What the one who reads a PDF should know, before the elements are made.

ocr-remark-failed = No se pudo leer la página { $page }: { $message }
ocr-remark-more-failed = { $count ->
    [one] Otra página más no se pudo leer.
    [many] Otras { $count } de páginas no se pudieron leer.
   *[other] Otras { $count } páginas no se pudieron leer.
}
ocr-remark-empty = No se encontró texto.
ocr-remark-poorly = { $count ->
    [one] Una página se leyó mal: { $pages }. Puede que se lea mejor con otro idioma, con el modelo Fraktur para la letra gótica o con otra disposición; pruébelo antes de volver a leerla.
    [many] { $count } de páginas se leyeron mal: { $pages }. Puede que se lean mejor con otro idioma, con el modelo Fraktur para la letra gótica o con otra disposición; pruebe una página antes de volver a leerlas todas.
   *[other] { $count } páginas se leyeron mal: { $pages }. Puede que se lean mejor con otro idioma, con el modelo Fraktur para la letra gótica o con otra disposición; pruebe una página antes de volver a leerlas todas.
}

## What a reading of a PDF came to (ADR 0044).

ocr-remark-counts = { $read ->
    [0] Ninguna página leída por Tesseract
    [one] Una página leída por Tesseract
    [many] { $read } de páginas leídas por Tesseract
   *[other] { $read } páginas leídas por Tesseract
}, { $taken ->
    [0] ninguna tomada del texto propio del PDF
    [one] una tomada del texto propio del PDF
    [many] { $taken } tomadas del texto propio del PDF
   *[other] { $taken } tomadas del texto propio del PDF
} y { $failed ->
    [0] ninguna que no se pudiera leer.
    [one] una que no se pudo leer.
    [many] { $failed } que no se pudieron leer.
   *[other] { $failed } que no se pudieron leer.
}
# Stands in the element in the place of a page that could not be read.
ocr-page-failed-line = [No se pudo leer esta página: { $message }]
ocr-why-no-tesseract = Tesseract, que lee el texto de las imágenes, no está instalado.

## The settings in plain words, stage 1: the Fraktur models named by the languages they were trained on.

# Under pages read poorly, where the language read was once set in Gothic type, and neither Norwegian nor Danish was read.
ocr-remark-fraktur = Los libros en letra gótica, como lo eran muchos noruegos, daneses, suecos y alemanes antes de 1900 aproximadamente, se leen con Fraktur (letra gótica), alemán, elegido en primer lugar o solo, sea cual sea su idioma. No conoce æ, ø ni å, y las lee como e, o y a.
# The same, where Norwegian or Danish was read: the Fraktur model of Glaukopis's server that knows æ, ø and å.
ocr-remark-fraktur-dan = Los libros noruegos y daneses en letra gótica, como lo eran muchos antes de 1900 aproximadamente, se leen con Fraktur (letra gótica), noruego y danés, importado del servidor de Glaukopis y elegido en primer lugar o solo, sean cuales sean los demás idiomas: conoce æ, ø y å, que el alemán no conoce.

# Making a PDF of a stack: none of its images or texts could be made a page.
ocr-book-no-pages = No había nada con lo que hacer una página.

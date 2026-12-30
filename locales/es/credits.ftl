# The credits of Glaukopis: what it is built on and comes with, with their
# licences, in the window that a button in the About section of the
# settings opens. The names of the projects and their licences are not
# translated: they are in src/lib/settings/credits.ts.

credits-button = Créditos y licencias…
credits-title = Créditos y licencias
credits-own-licence = Glaukopis es software libre bajo la Licencia Pública General de GNU, versión 3 o posterior (GPL-3.0-or-later). Está hecho con el trabajo de los proyectos de abajo, bajo las licencias que estos dan.
# Before the authors of a project, where its licence asks for them to be named.
credits-by = De { $who }
# What a name stands for, when it is a link: "Opens { $url }".
credits-open = Abre { $url }

## The groups

credits-group-built-on = En qué se basa
credits-group-copied = Código incorporado
credits-group-fonts = Fuentes
credits-group-data = Estilos, diccionarios y otros datos
credits-group-programs = Programas con los que trabaja, donde están instalados
credits-group-icons = Iconos
credits-group-owl = La lechuza
credits-group-lookup = Dónde se consultan las referencias
credits-lookup-about = Los DOI en doi.org, Crossref y DataCite; los libros en los catálogos K10plus, de las bibliotecas académicas noruegas, de la Deutsche Nationalbibliothek y de la Library of Congress; los preprints en arXiv; la literatura médica en PubMed. Solo se les envía lo que escriba en la consulta.

## What each is to Glaukopis

credits-what-tauri = El armazón de la aplicación: su ventana, y el camino entre la interfaz y el resto.
credits-what-tauri-plugins = Las ventanas para elegir archivos y carpetas, la apertura de archivos y direcciones en otros programas, y una ventana nueva cuando se inicia Glaukopis otra vez.
credits-what-webkitgtk = El motor web en el que se muestra la interfaz, en Linux. Forma parte del sistema, no de Glaukopis.
credits-what-gtk = Lo que ocurre con la ventana y con la página en Linux, para el registro.
credits-what-zbus = La ventana del sistema para elegir el programa en que abrir un archivo, y la lectura de la pantalla a través del portal del escritorio, en Linux.
credits-what-x11-dl = La lectura de la pantalla, para capturar una parte de ella, en Linux con X11.
credits-what-core-graphics = Los lugares de las pantallas, para capturar una parte de ellas, en macOS.
credits-what-core-foundation = La lectura de las ventanas de la pantalla, para capturar una parte de ella, en macOS.
credits-what-svelte = La interfaz está escrita con él.
credits-what-prosemirror = El editor de textos.
credits-what-yjs = Guarda los documentos, de modo que los cambios se puedan deshacer y compartir con otros a medida que se hacen.
credits-what-y-prosemirror = Une el editor de textos con lo que guarda un documento.
credits-what-y-protocols = El camino por el que los cambios de un documento compartido van al servidor y vuelven de él.
credits-what-lib0 = Pequeñas herramientas con las que está hecho Yjs, y con las que la interfaz escribe lo que envía al servidor.
credits-what-yrs = Guarda los documentos compartidos en el servidor que viene con Glaukopis.
credits-what-fractional-indexing = Mantiene el orden de los elementos y de las partes cuando varias personas los mueven a la vez.
credits-what-fluent-js = Las palabras de la interfaz, en todos los idiomas.
credits-what-fluent-rs = Las palabras del núcleo, en todos los idiomas, y la comprobación de las que se cambien.
credits-what-pluralrules = Qué forma de una palabra va con un número, en cada idioma.
credits-what-unic-langid = Lee los nombres de los idiomas.
credits-what-sys-locale = Averigua el idioma del sistema.
credits-what-typst = Da las letras en sus fuentes y compone las fórmulas.
credits-what-krilla = Escribe los archivos PDF.
credits-what-comemo = Recuerda lo que Typst ya ha calculado, para que las páginas se vuelvan a componer deprisa.
credits-what-moxcms = Convierte los colores de un documento en las tintas de una imprenta.
# The licence asks for the words about the Independent JPEG Group as they stand.
credits-what-jpeg-encoder = Escribe las fotografías en las tintas de una imprenta. This software is based in part on the work of the Independent JPEG Group.
credits-what-hayro = Dibuja las páginas de los archivos PDF, para leer su texto y para mostrarlas, y lee las imágenes de un PDF que se reduce.
credits-what-fax = Escribe las imágenes en blanco y negro como fax, para reducir los archivos PDF.
credits-what-lopdf = Lee y escribe archivos PDF, para el texto que tiene un PDF y para el texto que se pone sobre un escaneo.
credits-what-flate2 = Descomprime lo que los archivos PDF llevan comprimido, solo hasta un límite, para que un archivo pequeño no pueda llenar la memoria.
credits-what-pdf-text-part = Lee las fuentes y los mapas de caracteres de los archivos PDF, para el código de pdf-extract incorporado a Glaukopis.
credits-what-image = Lee y escribe imágenes.
credits-what-rusqlite = Lee la base de datos de Zotero, para importar sus referencias.
credits-what-sqlite = La base de datos en la que Zotero guarda sus referencias, leída a través de rusqlite. Compilada dentro en Windows y macOS; en Linux, la del sistema.
credits-what-roxmltree = Lee XML: estilos de citas, archivos de Word y lo que envían los catálogos.
credits-what-zip = Lee y escribe archivos de Word y OpenDocument, documentos como archivos y paquetes de idioma.
credits-what-calamine = Lee hojas de cálculo, para las tablas que se traen.
credits-what-kamadak-exif = Lee cuándo y dónde se tomó una fotografía.
credits-what-img-parts = Quita de una imagen lo que su archivo dice de ella, para los documentos anonimizados.
credits-what-onenote-parser = Lee los archivos propios de OneNote, para las notas que se traen de él.
credits-what-typed-path = Da al lector de los archivos de OneNote la ruta de un archivo.
credits-what-encoding-rs = Lee texto en las codificaciones de los archivos más antiguos.
credits-what-spellbook = Comprueba la ortografía, con diccionarios de Hunspell.
credits-what-icu = Sabe qué es cada carácter, para encontrar las palabras, y dónde puede terminar una línea.
credits-what-unicode-segmentation = Distingue las palabras de un texto, para dividirlas.
credits-what-hypher = Sabe dónde se pueden dividir las palabras, en muchos idiomas.
credits-what-ttf-parser = Lee lo que una fuente dice de sí misma.
credits-what-resvg = Dibuja imágenes SVG, para encontrar sus contornos.
credits-what-unicode-normalization = Lleva las letras con signos a una sola forma, para que se puedan encontrar y comparar.
credits-what-strsim = Cuánto se parecen dos nombres o títulos, para encontrar duplicados.
credits-what-ureq = Habla con los servicios en los que se consultan las referencias, y con el servidor de paquetes de idioma.
credits-what-sha2 = Distingue los archivos por lo que contienen, y encuentra los archivos de las notas que se traen de Evernote.
credits-what-base64 = Lleva imágenes y archivos como texto.
credits-what-serde = Lee y escribe los datos de Glaukopis como JSON.
credits-what-uuid = Da a todo lo que se guarda un nombre propio.
credits-what-time = Fechas y horas.
credits-what-tempfile = Escribe archivos de forma segura, por medio de un archivo junto a ellos.
credits-what-tracing = El registro de lo que hace la aplicación.
credits-what-thiserror = Los errores del servidor que viene con Glaukopis.
credits-what-tokio = Hace funcionar el servidor que viene con Glaukopis, para compartir documentos.
credits-what-axum = Responde a quienes se conectan al servidor que viene con Glaukopis.
credits-what-futures = Trabaja con lo que el servidor recibe y envía, a medida que llega.
credits-what-clap = Lee las opciones con que se inicia el servidor que viene con Glaukopis.
credits-what-getrandom = Hace los tokens y los códigos de invitación del servidor que viene con Glaukopis.
credits-what-libc = Mantiene la lectura de un PDF, en un proceso propio, dentro de unos límites de tiempo y de memoria, en Linux y macOS.
credits-what-windows-sys = Mantiene la lectura de un PDF, en un proceso propio, dentro de unos límites de tiempo y de memoria, y lee la pantalla para capturar una parte de ella, en Windows.
credits-what-pdf-extract = Lee el texto de los archivos PDF. Incorporado a Glaukopis como pdf-text, y cambiado para que dé los nombres de los glifos.
credits-what-literata = La fuente de los textos en la interfaz, y una de las que hay para las páginas de los documentos.
credits-what-inter = La fuente de la interfaz, y una de las que hay para las páginas de los documentos.
credits-what-stix = La fuente de las matemáticas en la interfaz, y una de las que hay para las fórmulas de los documentos.
credits-what-font = Una fuente para las páginas de los documentos.
credits-what-font-widths = Fuentes para las páginas de los documentos, del mismo ancho, letra por letra, que Times New Roman, Arial y Courier New.
credits-what-font-formulas = La fuente de las fórmulas en los documentos.
credits-what-foxit = Las fuentes que hacen las veces de las catorce fuentes estándar de PDF, cuando se dibujan archivos PDF y cuando se componen imágenes en PDF.
credits-what-colord-profiles = Los perfiles de las imprentas, que dicen cómo imprime cada una.
credits-what-csl-styles = Los estilos de citas que vienen con Glaukopis, y los que se obtienen del repositorio.
credits-what-csl-locales = Las palabras de las citas en cada idioma: «página», «capítulo» y similares.
credits-what-hyphenation-grc = Dónde se pueden dividir las palabras del griego antiguo al final de una línea.
credits-what-hyphenation-ro = Dónde se pueden dividir las palabras del rumano al final de una línea.
credits-what-ordboka = Las palabras de los diccionarios de noruego bokmål y nynorsk, que vienen con Glaukopis.
credits-what-ordbank = Las flexiones de las palabras de los diccionarios de noruego, y las palabras que faltan en Bokmålsordboka y Nynorskordboka.
credits-what-spell-norwegian = Las reglas de los diccionarios de noruego.
credits-what-spelling-en-us = El diccionario de inglés estadounidense, del servidor de paquetes de idioma.
credits-what-spelling-en-gb = El diccionario de inglés británico, del servidor de paquetes de idioma.
credits-what-spelling-sv = El diccionario de sueco, del servidor de paquetes de idioma.
credits-what-spelling-da = El diccionario de danés, del servidor de paquetes de idioma.
credits-what-spelling-de = El diccionario de alemán, del servidor de paquetes de idioma.
credits-what-spelling-fr = El diccionario de francés, del servidor de paquetes de idioma.
credits-what-spelling-it = El diccionario de italiano, del servidor de paquetes de idioma.
credits-what-tessdata = Los datos con los que Tesseract lee cada idioma, del servidor de paquetes de idioma.
credits-what-pandoc = Trae archivos de Word y de otros formatos, y hace documentos en Word, OpenDocument, LaTeX, HTML y EPUB.
credits-what-tesseract = Lee el texto de escaneos e imágenes.
credits-what-poppler = Dibuja las páginas de los archivos PDF que no se pueden dibujar de otro modo, para leer su texto.
credits-what-latex = Hace archivos PDF del LaTeX en que se hace un documento, con LuaLaTeX, XeLaTeX o pdfLaTeX.
credits-what-lucide = Los iconos de la interfaz.
credits-what-feather = Algunos iconos de Lucide están dibujados a partir de los de Feather.
credits-name-owl = La lechuza de Glaukopis
credits-what-owl = La marca y el icono de Glaukopis: la lechuza de Atenea, dibujada por Robert Emil Berge a partir de una fotografía de un tetradracma ateniense. Quien use el dibujo ha de nombrarlo a él como quien lo dibujó, y a Classical Numismatic Group, Inc. (http://www.cngcoins.com) como fuente de la imagen en que se basa.
credits-what-owl-photo = La fotografía a partir de la cual está dibujada la lechuza: un tetradracma ateniense de 454–404 a. C., de Classical Numismatic Group, Inc. (http://www.cngcoins.com).

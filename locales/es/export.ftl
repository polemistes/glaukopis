# The export of a document as a file, and its printing, in English. See locales/README.md.

# The name of an exported file, where the element has no name.
export-file-name = documento
export-title = Exportar
export-kind = Tipo de archivo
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

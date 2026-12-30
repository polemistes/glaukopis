# The export of a document as a file, and its printing, in English. See locales/README.md.

# The name of an exported file, where the element has no name.
export-file-name = documento
export-title = Exportar
export-kind = Tipo de ficheiro
export-docx-about = O que a maioria das editoras e revistas pede
export-odt-about = Para o LibreOffice Writer e outros
export-latex-about = Para compor com LuaLaTeX ou XeLaTeX
export-markdown-about = Texto simples, com as citações como chaves
export-html = Página web
export-html-about = Um só ficheiro, para ler num navegador
export-epub = Livro eletrónico
export-epub-about = EPUB, para leitores de livros eletrónicos e as aplicações que os leem; é o leitor que compõe o texto
export-biblatex = Manter as citações como comandos do BibLaTeX
export-biblatex-hint = As referências escrevem-se num ficheiro .bib ao lado do documento. O estilo de citação é então o do BibLaTeX mais próximo do escolhido.

## What of the pages goes into a file for Word or Writer, a row for each thing.

# The title of the window where the file is named; the kind is PDF, Word, and so on.
export-as = Exportar como { $kind }
export-run = Exportar…
export-working = A fazer o documento…
export-failed = Não foi possível fazer o documento.
export-stop = Parar
export-stopped = A exportação foi interrompida. Nenhum ficheiro foi escrito.
# Under the name of the file that was made: another file made with it.
export-also = com { $file }
export-missing = { $count ->
    [one] Uma obra citada não foi encontrada, e está marcada no texto.
    [many] { $count } obras citadas não foram encontradas, e estão marcadas no texto.
   *[other] { $count } obras citadas não foram encontradas, e estão marcadas no texto.
}
export-show-in-folder = Mostrar na pasta
export-open-failed = Não foi possível abrir o ficheiro
export-folder-failed = Não foi possível abrir a pasta
export-another = Exportar outro

# The credits of Glaukopis: what it is built on and comes with, with their
# licences, in the window that a button in the About section of the
# settings opens. The names of the projects and their licences are not
# translated: they are in src/lib/settings/credits.ts.

credits-button = Créditos e licenças…
credits-title = Créditos e licenças
credits-own-licence = O Glaukopis é software livre sob a GNU General Public License, versão 3 ou posterior (GPL-3.0-or-later). É feito com o trabalho dos projetos abaixo, sob as licenças que eles dão.
# Before the authors of a project, where its licence asks for them to be named.
credits-by = De { $who }
# What a name stands for, when it is a link: "Opens { $url }".
credits-open = Abre { $url }

## The groups

credits-group-built-on = O que lhe serve de base
credits-group-copied = Código que lhe foi incorporado
credits-group-fonts = Fontes
credits-group-data = Estilos, dicionários e outros dados
credits-group-programs = Programas com que trabalha, onde estão instalados
credits-group-icons = Ícones
credits-group-owl = A coruja
credits-group-lookup = Onde se consultam as referências
credits-lookup-about = Os DOI em doi.org, no Crossref e no DataCite; os livros nos catálogos do K10plus, das bibliotecas universitárias norueguesas, da Deutsche Nationalbibliothek e da Library of Congress; os preprints no arXiv; a literatura médica no PubMed. Só lhes é enviado o que se escreve na consulta.

## What each is to Glaukopis

credits-what-tauri = A armação da aplicação: a sua janela, e o caminho entre a interface e o resto.
credits-what-tauri-plugins = As janelas para escolher ficheiros e pastas, abrir ficheiros e endereços noutros programas, e uma nova janela quando o Glaukopis é iniciado de novo.
credits-what-webkitgtk = O motor web em que a interface é mostrada, no Linux. É parte do sistema, não do Glaukopis.
credits-what-gtk = O que acontece à janela e à página no Linux, para o registo.
credits-what-zbus = A janela do sistema para escolher um programa em que abrir um ficheiro, e a leitura do ecrã pelo portal do ambiente de trabalho, no Linux.
credits-what-x11-dl = A leitura do ecrã, para dele recortar uma parte, no Linux com X11.
credits-what-core-graphics = Os lugares dos monitores, para recortar uma parte do ecrã, no macOS.
credits-what-core-foundation = A leitura das janelas do ecrã, para dele recortar uma parte, no macOS.
credits-what-svelte = A interface é escrita com ele.
credits-what-prosemirror = O editor de textos.
credits-what-yjs = Guarda os documentos, de modo que as alterações possam ser anuladas e partilhadas com outros à medida que se fazem.
credits-what-y-prosemirror = Liga o editor de textos ao que um documento guarda.
credits-what-y-protocols = O modo como as alterações a um documento partilhado vão para o servidor e vêm dele.
credits-what-lib0 = Pequenas ferramentas com que o Yjs é construído, e com que a interface escreve o que envia ao servidor.
credits-what-yrs = Guarda os documentos partilhados no servidor que vem com o Glaukopis.
credits-what-fractional-indexing = Mantém a ordem dos elementos e das partes quando várias pessoas os movem ao mesmo tempo.
credits-what-fluent-js = As palavras da interface, em todas as línguas.
credits-what-fluent-rs = As palavras do núcleo, em todas as línguas, e a verificação das palavras próprias.
credits-what-pluralrules = Que forma de uma palavra acompanha um número, em cada língua.
credits-what-unic-langid = Lê os nomes das línguas.
credits-what-sys-locale = Descobre a língua do sistema.
credits-what-typst = Dá as letras nas suas fontes e compõe as fórmulas.
credits-what-krilla = Escreve os ficheiros PDF.
credits-what-comemo = Lembra-se do que o Typst calculou, para que as páginas se componham depressa de novo.
credits-what-moxcms = Converte as cores de um documento nas tintas de uma máquina de impressão.
# The licence asks for the words about the Independent JPEG Group as they stand.
credits-what-jpeg-encoder = Escreve fotografias nas tintas de uma máquina de impressão. This software is based in part on the work of the Independent JPEG Group.
credits-what-hayro = Desenha as páginas dos ficheiros PDF, para ler o seu texto e para as mostrar, e lê as imagens de um PDF cujo tamanho se reduz.
credits-what-fax = Escreve imagens a preto e branco como fax, para reduzir os ficheiros PDF.
credits-what-lopdf = Lê e escreve ficheiros PDF, para o texto que um PDF tem e para o texto posto sobre uma digitalização.
credits-what-flate2 = Descomprime o que os ficheiros PDF contêm comprimido, só até um limite, para que um ficheiro pequeno não encha a memória.
credits-what-pdf-text-part = Lê as fontes e os mapas de caracteres dos ficheiros PDF, para o código do pdf-extract incorporado no Glaukopis.
credits-what-image = Lê e escreve imagens.
credits-what-rusqlite = Lê a base de dados do Zotero, para importar as suas referências.
credits-what-sqlite = A base de dados em que o Zotero guarda as suas referências, lida através do rusqlite. Compilada com o programa no Windows e no macOS; no Linux, a do sistema.
credits-what-roxmltree = Lê XML: estilos de citação, ficheiros do Word e o que os catálogos enviam.
credits-what-zip = Lê e escreve ficheiros do Word e do OpenDocument, documentos como ficheiros e pacotes de língua.
credits-what-calamine = Lê folhas de cálculo, para as tabelas que se trazem.
credits-what-kamadak-exif = Lê quando e onde uma fotografia foi tirada.
credits-what-img-parts = Tira de uma imagem o que o seu ficheiro diz de si, para documentos anonimizados.
credits-what-onenote-parser = Lê os ficheiros próprios do OneNote, para as notas que dele se trazem.
credits-what-typed-path = Entrega ao leitor dos ficheiros do OneNote o caminho de um ficheiro.
credits-what-encoding-rs = Lê texto nas codificações que têm os ficheiros mais antigos.
credits-what-spellbook = Verifica a ortografia, com dicionários do Hunspell.
credits-what-icu = Sabe o que é cada carácter, para encontrar palavras, e onde uma linha pode acabar.
credits-what-unicode-segmentation = Distingue as palavras de um texto, para as dividir.
credits-what-hypher = Sabe onde as palavras podem ser divididas, em muitas línguas.
credits-what-ttf-parser = Lê o que uma fonte diz de si.
credits-what-resvg = Desenha imagens SVG, para encontrar os seus contornos.
credits-what-unicode-normalization = Leva as letras com sinais a uma só forma, para que se encontrem e se comparem.
credits-what-strsim = Quão parecidos são dois nomes ou títulos, para encontrar duplicados.
credits-what-ureq = Fala com os serviços em que se consultam as referências, e com o servidor dos pacotes de língua.
credits-what-sha2 = Distingue os ficheiros pelo que contêm, e encontra os ficheiros das notas trazidas do Evernote.
credits-what-base64 = Transporta imagens e ficheiros como texto.
credits-what-serde = Lê e escreve os dados do Glaukopis como JSON.
credits-what-uuid = Dá a tudo o que se guarda um nome próprio.
credits-what-time = Datas e horas.
credits-what-tempfile = Escreve ficheiros em segurança, através de um ficheiro ao lado deles.
credits-what-tracing = O registo do que a aplicação faz.
credits-what-thiserror = Os erros do servidor que vem com o Glaukopis.
credits-what-tokio = Faz correr o servidor que vem com o Glaukopis, para partilhar documentos.
credits-what-axum = Responde a quem se liga ao servidor que vem com o Glaukopis.
credits-what-futures = Trabalha com o que o servidor recebe e envia, à medida que chega.
credits-what-clap = Lê aquilo com que se inicia o servidor que vem com o Glaukopis.
credits-what-getrandom = Faz as chaves e os códigos de convite do servidor que vem com o Glaukopis.
credits-what-libc = Mantém a leitura de um PDF, num processo próprio, dentro de limites de tempo e de memória, no Linux e no macOS.
credits-what-windows-sys = Mantém a leitura de um PDF, num processo próprio, dentro de limites de tempo e de memória, e lê o ecrã para dele recortar uma parte, no Windows.
credits-what-pdf-extract = Lê o texto dos ficheiros PDF. Incorporado no Glaukopis como pdf-text e alterado, para que dê os nomes dos glifos.
credits-what-literata = A fonte dos textos na interface, e uma para as páginas dos documentos.
credits-what-inter = A fonte da interface, e uma para as páginas dos documentos.
credits-what-stix = A fonte da matemática na interface, e uma para as fórmulas dos documentos.
credits-what-font = Uma fonte para as páginas dos documentos.
credits-what-font-widths = Fontes para as páginas dos documentos, tão largas, letra por letra, como Times New Roman, Arial e Courier New.
credits-what-font-formulas = A fonte das fórmulas nos documentos.
credits-what-foxit = As fontes que substituem as catorze fontes padrão do PDF, quando se desenham ficheiros PDF e quando se compõem imagens em PDF.
credits-what-colord-profiles = Os perfis de impressão, que dizem como cada máquina imprime.
credits-what-csl-styles = Os estilos de citação que vêm com o Glaukopis, e os que se obtêm do repositório.
credits-what-csl-locales = As palavras das citações em cada língua: «página», «capítulo» e semelhantes.
credits-what-hyphenation-grc = Onde as palavras do grego antigo podem ser divididas no fim de uma linha.
credits-what-hyphenation-ro = Onde as palavras do romeno podem ser divididas no fim de uma linha.
credits-what-ordboka = As palavras dos dicionários de norueguês bokmål e nynorsk, que vêm com o Glaukopis.
credits-what-ordbank = As flexões das palavras dos dicionários de norueguês, e as palavras que o Bokmålsordboka e o Nynorskordboka deixam de fora.
credits-what-spell-norwegian = As regras dos dicionários de norueguês.
credits-what-spelling-en-us = O dicionário de inglês americano, do servidor dos pacotes de língua.
credits-what-spelling-en-gb = O dicionário de inglês britânico, do servidor dos pacotes de língua.
credits-what-spelling-sv = O dicionário de sueco, do servidor dos pacotes de língua.
credits-what-spelling-da = O dicionário de dinamarquês, do servidor dos pacotes de língua.
credits-what-spelling-de = O dicionário de alemão, do servidor dos pacotes de língua.
credits-what-spelling-fr = O dicionário de francês, do servidor dos pacotes de língua.
credits-what-spelling-it = O dicionário de italiano, do servidor dos pacotes de língua.
credits-what-tessdata = Aquilo com que o Tesseract lê cada língua, do servidor dos pacotes de língua.
credits-what-pandoc = Traz ficheiros do Word e de outros formatos, e faz documentos como Word, OpenDocument, LaTeX, HTML e EPUB.
credits-what-tesseract = Lê o texto de digitalizações e imagens.
credits-what-poppler = Desenha as páginas de ficheiros PDF que de outro modo não se podem desenhar, para ler o seu texto.
credits-what-latex = Faz ficheiros PDF do LaTeX em que um documento se faz, com LuaLaTeX, XeLaTeX ou pdfLaTeX.
credits-what-lucide = Os ícones da interface.
credits-what-feather = Alguns dos ícones do Lucide são desenhados a partir dos do Feather.
credits-name-owl = A coruja do Glaukopis
credits-what-owl = A marca e o ícone do Glaukopis: a coruja de Atena, desenhada por Robert Emil Berge a partir de uma fotografia de um tetradracma ateniense. Quem usar o desenho nomeia-o como quem o desenhou, e o Classical Numismatic Group, Inc. (http://www.cngcoins.com) como a origem do que lhe serviu de modelo.
credits-what-owl-photo = A fotografia a partir da qual a coruja foi desenhada: um tetradracma ateniense de 454–404 a.C., do Classical Numismatic Group, Inc. (http://www.cngcoins.com).

# What the core says of references brought in from elsewhere, in English.
# See locales/README.md.

## Where the references came from, as the list of them says: "3 references in pasted text".

core-import-pasted = texto colado
core-import-files = { $count ->
    [one] { $count } ficheiro
    [many] { $count } ficheiros
   *[other] { $count } ficheiros
}

## Files of BibTeX and BibLaTeX.

core-import-file-not-found = O ficheiro «{ $name }» não foi encontrado.
core-import-empty-entry = Linha { $line }: a entrada «{ $key }» está vazia e ficou de fora.
# Where in a file a reference that has no key was found.
core-import-origin-line = linha { $line }
core-import-origin-key-line = { $key }, linha { $line }

## What went wrong as the references were taken in, each after the reference
## it concerns: Nagy 1979 “The Best of the Achaeans”.

core-import-title = «{ $title }»
core-import-merge-gone = { $reference }: a entrada com que se ia fundir já lá não está

## PDF files.

core-import-not-a-pdf = { $name } não é um PDF.
# The service is a name: Crossref, DataCite.
core-import-details-from = Os dados vêm de { $service }.
core-import-number-unknown = Encontrou-se um número no ficheiro, mas as bases de dados nada sabem dele; os dados vêm do próprio ficheiro e devem ser verificados.
core-import-databases-failed = Não foi possível consultar as bases de dados ({ $error }); os dados vêm do próprio ficheiro e devem ser verificados.

## Zotero.

core-import-zotero-my-library = A Minha Biblioteca
core-import-zotero-group = Grupo { $id }
core-import-zotero-the-library = a biblioteca { $id } no Zotero
core-import-zotero-own-library = a biblioteca própria do utilizador no Zotero
core-import-zotero-the-collection = a coleção { $key } no Zotero
core-import-zotero-unknown-base = O ficheiro «{ $name }» não foi encontrado. O Zotero remete para ele a partir de uma pasta à sua escolha, que aqui não se conhece.
core-import-zotero-empty-item = O item { $key } no Zotero está vazio e ficou de fora.
core-import-zotero-alone = { $count ->
    [one] { $count } ficheiro ou nota está no Zotero sem pertencer a nenhuma referência, e ficou de fora.
    [many] { $count } ficheiros e notas estão no Zotero sem pertencer a nenhuma referência, e ficaram de fora.
   *[other] { $count } ficheiros e notas estão no Zotero sem pertencer a nenhuma referência, e ficaram de fora.
}
# The role is Zotero's own name for it: "recipient", "reviewed author".
core-import-zotero-not-a-field = O Zotero dá { $name } como { $role }, para o que o BibLaTeX não tem campo. O nome ficou de fora.
core-import-zotero-collaborator = O Zotero nomeia { $name } como { $role }, para o que o BibLaTeX não tem campo. O nome foi posto entre os colaboradores, e o papel não é guardado.
core-import-zotero-collaborator-unnamed = O Zotero nomeia { $name } num papel a que não dá nome, e o BibLaTeX não tem campo para isso. O nome foi posto entre os colaboradores.
core-import-zotero-left-out = O campo «{ $field }» do Zotero não tem correspondente no BibLaTeX e ficou de fora: { $value }

## Zotero's database.

core-import-zotero-no-database = uma base de dados do Zotero ({ $file }) em { $path }
core-import-zotero-copying = ao copiar { $path } para uma pasta temporária
core-import-zotero-locked = O Zotero mantém { $path } bloqueado enquanto está aberto, por isso não foi possível lê-lo. Feche o Zotero e importe de novo
core-import-zotero-empty = o ficheiro está vazio
core-import-zotero-disturbed = O Zotero estava a escrever na sua base de dados enquanto esta era lida. Se faltar alguma coisa, feche o Zotero e importe de novo.
core-import-zotero-backup-read = Não foi possível ler a base de dados do Zotero ({ $error }). Leu-se em seu lugar a cópia de segurança, { $backup }: falta o que mudou no Zotero desde que a cópia foi feita.
core-import-zotero-backup-read-locked = O Zotero mantém a sua base de dados bloqueada enquanto está aberto, por isso não foi possível lê-la. Leu-se em seu lugar a cópia de segurança, { $backup }: falta o que foi alterado no Zotero desde que essa cópia foi feita. Feche o Zotero e importe de novo para ler a própria base de dados.
core-import-zotero-not-a-database = { $path } não é uma base de dados do Zotero.
core-import-zotero-unreadable = A base de dados do Zotero tem uma forma que aqui não se consegue ler: { $what }. Se foi escrita por uma versão antiga do Zotero, abri-la uma vez numa versão atual põe-na em dia.
core-import-zotero-unreadable-version = A base de dados do Zotero tem uma forma que aqui não se consegue ler (versão { $version } da base de dados do Zotero): { $what }. Se foi escrita por uma versão antiga do Zotero, abri-la uma vez numa versão atual põe-na em dia.
core-import-zotero-no-table = falta a tabela «{ $table }»
core-import-zotero-no-column = a tabela «{ $table }» não tem a coluna «{ $column }»
# What is lacking where a table is not there: one of the six below.
core-import-zotero-no-optional = A base de dados do Zotero não tem a tabela «{ $table }» na forma que aqui se conhece: { $consequence }.
core-import-zotero-no-bin = os itens do lixo do Zotero não se distinguem dos outros
core-import-zotero-no-collections = as coleções não foram lidas
core-import-zotero-no-attachments = os ficheiros anexos não foram lidos
core-import-zotero-no-notes = as notas não foram lidas
core-import-zotero-no-keywords = as palavras-chave não foram lidas
core-import-zotero-no-group-names = os nomes das bibliotecas de grupo não se conhecem

## PDF files, as they are read for a reference.

core-import-pdf-empty = O ficheiro «{ $name }» está vazio.
core-import-pdf-not-a-pdf = O ficheiro «{ $name }» não é um PDF.
core-import-pdf-not-started = Não foi possível ler «{ $name }», porque não se conseguiu iniciar um processo em que o ler: { $message }
core-import-pdf-unreadable = Não foi possível ler o ficheiro: está danificado, protegido por palavra-passe, ou é demasiado grande.
core-import-pdf-scan = O ficheiro não tem camada de texto: é uma digitalização.
core-import-pdf-from-file = Os dados vêm do próprio ficheiro, não de um catálogo, e devem ser verificados.
core-import-pdf-from-metadata = Não se encontrou DOI nem ISBN no ficheiro; os dados vêm dos metadados do próprio ficheiro e devem ser verificados.
core-import-pdf-unknown = Não se encontrou DOI nem ISBN no ficheiro, e os seus metadados não dizem o que ele é: os dados têm de ser preenchidos.

## Tables, from files of text and of sheets.

core-import-table-too-large = O ficheiro tem { $size } MB. Uma tabela lê-se de um ficheiro de { $most } MB no máximo.
core-import-table-kinds = As tabelas leem-se de CSV e de outro texto com os valores separados por vírgulas, pontos e vírgulas ou tabulações, e das folhas de cálculo do LibreOffice (.ods) e do Excel (.xlsx, .xls).
core-import-table-empty = Não há nada no ficheiro.
# The rows are a number, or where the counting was given up, the message below.
core-import-table-rows = A tabela tem { $rows } linhas. Uma tabela num texto pode ter { $most } no máximo: não é uma folha de cálculo.
core-import-table-columns = A tabela tem { $columns } colunas. Uma tabela num texto pode ter { $most } no máximo: não é uma folha de cálculo.
core-import-table-more-than = mais de { $count }

## Files brought in, to become documents.

core-import-document-stopped = A leitura foi interrompida.
core-import-pdfs-stopped = Interrompeu-se a averiguação do que os ficheiros são. Nada foi acrescentado.
core-import-document-kind = «{ $file }» não é de um tipo que se possa trazer. Podem trazer-se Word (DOCX), OpenDocument (ODT), Markdown, HTML, LaTeX, RTF, EPUB, Org, reStructuredText, Typst e texto simples.
core-import-document-too-large = «{ $file }» tem mais de 50 MB, mais do que se pode trazer.
core-import-document-too-deep = «{ $file }» tem partes encaixadas umas nas outras a uma profundidade demasiado grande para ser trazido: mais do que se consegue ler, algumas centenas de níveis. Uma página guardada de um site pode ser guardada de novo como HTML simples, ou o seu texto copiado para um novo documento.
# The kind is the kind of file: Word (DOCX), plain text.
core-import-document-unreadable = Não foi possível ler «{ $file }» como { $kind }. Pode estar danificado, ou ser de outro tipo que não o que o nome diz. O Pandoc, que o lê, disse: { $message }
core-import-document-pandoc-unreadable = não foi possível ler o que o Pandoc fez de «{ $file }»: { $error }
# The title of a document made of a file that has none, nor a name.
core-import-document-untitled = Sem título
core-import-document-plain-text = texto simples
core-import-document-notebook = caderno Jupyter

## What the one who brings a file in should know of it.

core-import-document-found = { $count ->
    [one] { $made ->
        [all] Encontrou-se { $count } citação ainda não ligada a uma das suas referências, feita por um gestor de referências. Fica como texto, tal como foi escrita, e pode ser percorrida quando o ficheiro tiver sido trazido, e mais tarde.
       *[none] Encontrou-se { $count } citação ainda não ligada a uma das suas referências. Fica como texto, tal como foi escrita, e pode ser percorrida quando o ficheiro tiver sido trazido, e mais tarde.
    }
    [many] { $made ->
        [all] Encontraram-se { $count } citações ainda não ligadas às suas referências, todas feitas por um gestor de referências. Ficam como texto, tal como foram escritas, e podem ser percorridas quando o ficheiro tiver sido trazido, e mais tarde.
        [some] Encontraram-se { $count } citações ainda não ligadas às suas referências, { $some } delas feitas por um gestor de referências. Ficam como texto, tal como foram escritas, e podem ser percorridas quando o ficheiro tiver sido trazido, e mais tarde.
       *[none] Encontraram-se { $count } citações ainda não ligadas às suas referências. Ficam como texto, tal como foram escritas, e podem ser percorridas quando o ficheiro tiver sido trazido, e mais tarde.
    }
   *[other] { $made ->
        [all] Encontraram-se { $count } citações ainda não ligadas às suas referências, todas feitas por um gestor de referências. Ficam como texto, tal como foram escritas, e podem ser percorridas quando o ficheiro tiver sido trazido, e mais tarde.
        [some] Encontraram-se { $count } citações ainda não ligadas às suas referências, { $some } delas feitas por um gestor de referências. Ficam como texto, tal como foram escritas, e podem ser percorridas quando o ficheiro tiver sido trazido, e mais tarde.
       *[none] Encontraram-se { $count } citações ainda não ligadas às suas referências. Ficam como texto, tal como foram escritas, e podem ser percorridas quando o ficheiro tiver sido trazido, e mais tarde.
    }
}
core-import-document-endnote = { $count ->
    [one] { $count } citação feita pelo EndNote é trazida como o texto que mostra, e não está entre as citações soltas: não foi possível ler o que o EndNote diz das obras.
    [many] { $count } citações feitas pelo EndNote são trazidas como o texto que mostram, e não estão entre as citações soltas: não foi possível ler o que o EndNote diz das obras.
   *[other] { $count } citações feitas pelo EndNote são trazidas como o texto que mostram, e não estão entre as citações soltas: não foi possível ler o que o EndNote diz das obras.
}
core-import-document-bookmarks = { $count ->
    [one] O ficheiro guarda { $count } citação num marcador, e não foi possível ler o que ela cita: é texto tal como está. O Zotero guarda-as de outro modo quando as preferências do documento o dizem.
    [many] O ficheiro guarda { $count } citações em marcadores, e não foi possível ler o que elas citam: são texto tal como estão. O Zotero guarda-as de outro modo quando as preferências do documento o dizem.
   *[other] O ficheiro guarda { $count } citações em marcadores, e não foi possível ler o que elas citam: são texto tal como estão. O Zotero guarda-as de outro modo quando as preferências do documento o dizem.
}
core-import-document-bibliography = O ficheiro tem uma bibliografia, sob «{ $heading }». É trazida como texto, como o resto. O Glaukopis faz uma bibliografia própria a partir do que se cita.
core-import-document-bibliography-made = O ficheiro tem uma bibliografia, feita pelo seu gestor de referências. É trazida como texto, como o resto. O Glaukopis faz uma bibliografia própria a partir do que se cita.
core-import-document-tracked = O ficheiro tem alterações registadas. O texto é trazido tal como fica quando todas são aceites.
core-import-document-comments = O ficheiro tem comentários na margem, que ficam de fora.
core-import-document-heading-notes = { $count ->
    [one] Uma nota num título fica no início do texto que está sob ele: um título não pode ter nota.
    [many] { $count } notas em títulos ficam no início do texto que está sob cada um: um título não pode ter nota.
   *[other] { $count } notas em títulos ficam no início do texto que está sob cada um: um título não pode ter nota.
}
core-import-document-headings = { $count ->
    [one] { $count } título dentro de uma citação, de uma lista ou de uma tabela é trazido como parágrafo em negrito.
    [many] { $count } títulos dentro de citações, listas ou tabelas são trazidos como parágrafos em negrito.
   *[other] { $count } títulos dentro de citações, listas ou tabelas são trazidos como parágrafos em negrito.
}
core-import-document-rules = { $count ->
    [one] { $count } filete horizontal fica de fora.
    [many] { $count } filetes horizontais ficam de fora.
   *[other] { $count } filetes horizontais ficam de fora.
}
core-import-document-raw = { $count ->
    [one] { $count } trecho de HTML ou TeX em bruto fica de fora.
    [many] { $count } trechos de HTML ou TeX em bruto ficam de fora.
   *[other] { $count } trechos de HTML ou TeX em bruto ficam de fora.
}
core-import-document-pictures-wanting = { $count ->
    [one] { $count } imagem que o ficheiro contém não está no texto que foi lido, e fica de fora. Pode estar no cabeçalho ou no rodapé das páginas, ou num desenho.
    [many] { $count } imagens que o ficheiro contém não estão no texto que foi lido, e ficam de fora. Podem estar no cabeçalho ou no rodapé das páginas, ou num desenho.
   *[other] { $count } imagens que o ficheiro contém não estão no texto que foi lido, e ficam de fora. Podem estar no cabeçalho ou no rodapé das páginas, ou num desenho.
}

## A picture of a file brought in that is left out, and why.

core-import-document-picture-left-out = A imagem «{ $name }» fica de fora: { $why }.
core-import-document-picture-kind = é de um tipo que não se lê ({ $kind })
core-import-document-picture-not-read = não é uma imagem de um tipo que se leia
core-import-document-picture-unreadable = não foi possível lê-la
core-import-document-picture-network = está na rede, e de lá nada se vai buscar
core-import-document-picture-not-taken-out = não foi possível tirá-la do ficheiro
core-import-document-picture-outside = não está no ficheiro, mas noutro lugar deste computador, e de lá não se tira
core-import-document-picture-outside-folder = está fora da pasta do ficheiro trazido, que só toma os ficheiros da sua própria pasta e abaixo dela
core-import-document-picture-not-found = não foi encontrada onde o ficheiro trazido diz que está
core-import-document-picture-too-large = tem mais de 50 MB
core-import-document-picture-file-unreadable = não foi possível ler o ficheiro

## What a file brought in takes in from other files (LaTeX's \input, the includes
## of reStructuredText, Org, AsciiDoc and Typst), and what was left out.
## $name is the file as the file brought in names it.

core-import-document-include-outside = O ficheiro «{ $name }», que é incluído, está fora da pasta do ficheiro trazido e ficou de fora: um ficheiro trazido só lê os ficheiros da sua própria pasta e abaixo dela.
core-import-document-include-not-found = O ficheiro «{ $name }», que é incluído, não foi encontrado na pasta do ficheiro trazido e ficou de fora.
core-import-document-include-network = «{ $name }», que é incluído, está na rede, e de lá nada se obtém: ficou de fora.
core-import-document-include-unreadable = Não foi possível ler como texto (UTF-8) o ficheiro «{ $name }», que é incluído, e ficou de fora.
core-import-document-include-circle = O ficheiro «{ $name }» inclui-se a si mesmo, através dos ficheiros que inclui; foi lido uma vez.
core-import-document-include-too-deep = O ficheiro «{ $name }» ficou de fora: os ficheiros incluídos incluem outros a uma profundidade de mais de { $count }.
core-import-document-include-too-large = O ficheiro «{ $name }» ficou de fora: com os ficheiros incluídos, passaria dos 50 MB.
# A Typst module imported as a whole (#import "file.typ" or #import "file.typ" as name).
core-import-document-include-module = O ficheiro Typst «{ $name }» é importado por inteiro, sob um nome próprio, o que aqui não se lê; ficou de fora. Lê-se o que dele é importado pelo nome.

## A file of text that is neither UTF-8 nor UTF-16, brought in as references, a document or a table.

# $name is the name of the file.
core-import-read-as-western = «{ $name }» não está escrito em UTF-8 nem em UTF-16, e foi lido como europeu ocidental (Windows-1252). Letras de outros alfabetos podem ter saído erradas: para ter a certeza, guarde o ficheiro como UTF-8 e traga-o de novo.

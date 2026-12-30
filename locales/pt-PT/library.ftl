# The library: the references, the form they are written in, and what
# brings them in, in English. The fields and types of the form are in
# fields.ftl. See locales/README.md.

## The form of a reference.

library-form-often-used = Mais usados
library-form-add-field = Acrescentar campo
library-form-citation-key = Chave de citação
# In the empty field of the citation key: what it is given if nothing is written.
library-form-key-made = feita do autor e do ano
library-form-date-problem = Escreva uma data como 1979, 1979-05 ou 1979-05-12; um intervalo como 1979/1985.
library-form-remove-field = Remover { $field }
# A button at a title: it is written in small letters but for its first word.
library-form-sentence = Como numa frase

## The people of a reference, with the name of their field: “Author: family name”.

library-names-kept-whole = Campo único
library-names-prefix-suffix = Prefixo e sufixo
library-names-move-up = Mover para cima
library-names-move-down = Mover para baixo
library-names-more = Mais
library-names-name = Nome
library-names-name-of = { $role }: nome
library-names-family = Apelido
library-names-family-of = { $role }: apelido
library-names-given = Nomes próprios
library-names-given-of = { $role }: nomes próprios
library-names-prefix = Prefixo
library-names-prefix-of = { $role }: prefixo
library-names-suffix = Sufixo
library-names-suffix-of = { $role }: sufixo
# The button under a field of names. Its own words, not the field's label
# put in small letters, which is wrong in a language that writes nouns with
# a capital.
library-names-add = Acrescentar um nome
library-names-add-of = { $role }: acrescentar um nome

## Words for references, wherever they are shown.

library-untitled = Sem título
library-no-author = Sem autor
library-no-title = Sem título
library-in-library = Entre as suas referências

## Why a reference is taken for another: “the same DOI and the same file”.

library-reason-doi = o mesmo DOI
library-reason-isbn = o mesmo ISBN
library-reason-identical = dados idênticos
# How far the title, the author and the year agree: the same, like (titles
# that differ in a few letters or a subtitle, an author in common, years a
# year apart), or none (one of them says nothing of it).
library-reason-alike = { $title ->
    [same] { $author ->
        [same] { $year ->
            [same] o mesmo título, autor e ano
            [like] o mesmo título e autor, um ano de diferença
           *[none] o mesmo título e autor, o ano só numa delas
        }
        [like] { $year ->
            [same] o mesmo título e ano, e um autor em comum
            [like] o mesmo título, um autor em comum, um ano de diferença
           *[none] o mesmo título, um autor em comum, o ano só numa delas
        }
       *[none] { $year ->
            [same] o mesmo título e ano, o autor só numa delas
            [like] o mesmo título, um ano de diferença, o autor só numa delas
           *[none] o mesmo título, o autor e o ano só numa delas
        }
    }
   *[like] { $author ->
        [same] { $year ->
            [same] o mesmo autor e ano, e um título parecido
            [like] o mesmo autor, um título parecido, um ano de diferença
           *[none] o mesmo autor, um título parecido, o ano só numa delas
        }
        [like] { $year ->
            [same] o mesmo ano, um título parecido, um autor em comum
            [like] um título parecido, um autor em comum, um ano de diferença
           *[none] um título parecido, um autor em comum, o ano só numa delas
        }
       *[none] { $year ->
            [same] o mesmo ano, um título parecido, o autor só numa delas
            [like] um título parecido, um ano de diferença, o autor só numa delas
           *[none] um título parecido, o autor e o ano só numa delas
        }
    }
}
library-reason-file = o mesmo ficheiro
library-reason-name = com um nome como o dela
library-reason-first-page = a primeira página concorda
library-reason-folder = numa pasta com um nome como o dela
library-reason-searched = dos serviços, pelo título
library-reason-words = das palavras procuradas
# Several reasons: those before the last, set apart by commas, and the last.
library-reasons = { $others } e { $last }

## The size of a file.

library-size-bytes = { $size } B
library-size-kilobytes = { $size } kB
library-size-megabytes = { $size } MB

## What may be in the library already, while a reference is written.

library-duplicate-certain = Já tem esta referência.
library-duplicate-probable = Pode já ter esta referência.
library-duplicate-use = Usar esta

## Duplicates in the library.

library-duplicates-title = Duplicados
library-duplicates-count = { $count ->
    [one] { $count } referência parece estar lá mais de uma vez
    [many] { $count } referências parecem estar lá mais de uma vez
   *[other] { $count } referências parecem estar lá mais de uma vez
}
library-duplicates-none = Sem duplicados
    .text = Nenhuma referência parece estar lá mais de uma vez.
library-duplicates-no-more = Não há mais duplicados
    .text = As citações das referências que se fundiram citam agora as que ficaram.
library-duplicates-how = Quando as referências se fazem uma só, a que fica recebe das outras o que lhe falta, e guarda o seu onde diferem. Os ficheiros e as coleções juntam-se, e o que as citava cita a que ficou.
library-duplicates-same = A mesma
library-duplicates-probably-same = Provavelmente a mesma
library-duplicates-keep-which = A que fica
library-duplicates-kept = Fica
library-duplicates-different = Não são duplicados
library-duplicates-merge = Fundir
library-duplicates-merging = A fundir…
library-duplicates-failed = Não foi possível procurar duplicados nas referências
library-duplicates-merge-failed = Não foi possível fundi-las

## Importing references: what a file holds, against what the library has.

library-import = Importar
library-import-title = Importar referências
# What is imported, and from where: a file, Zotero.
library-import-subtitle = { $count ->
    [one] { $count } referência em { $source }
    [many] { $count } referências em { $source }
   *[other] { $count } referências em { $source }
}
library-import-review = { $count ->
    [one] { $count } referência que talvez já tenha
    [many] { $count } referências que talvez já tenha
   *[other] { $count } referências que talvez já tenha
}
library-import-new = { $count ->
    [one] { $count } referência nova
    [many] { $count } referências novas
   *[other] { $count } referências novas
}
library-import-complete = { $count ->
    [one] { $count } referência que já tem ganha dados
    [many] { $count } referências que já tem ganham dados
   *[other] { $count } referências que já tem ganham dados
}
library-import-known = { $count ->
    [one] { $count } referência que já tem
    [many] { $count } referências que já tem
   *[other] { $count } referências que já tem
}
library-import-repeated = { $count ->
    [one] { $count } referência repetida dentro da importação
    [many] { $count } referências repetidas dentro da importação
   *[other] { $count } referências repetidas dentro da importação
}
# The fields a reference of the library would be given: “Would gain: Publisher, Place”.
library-import-would-gain = Ganharia: { $fields }
library-import-gains-file = Ficheiro
library-import-gains-zotero = Chave do Zotero
library-import-what-to-do = O que fazer
library-import-merge = A mesma obra: completar a que tenho
library-import-skip = A mesma obra: deixar a minha como está
library-import-add = Outra obra: acrescentá-la
# One answer for every candidate in the same case: “For all 16 that are the same: …”.
library-import-all-certain = Para todas as { $count } que são a mesma:
library-import-all-probable = Para todas as { $count } que provavelmente são a mesma:
library-import-all-merge = Completar as que tenho
library-import-all-skip = Deixar as minhas como estão
library-import-all-add = Acrescentá-las mesmo assim
library-import-more = …e mais { $count }.
library-import-unread = { $count ->
    [one] { $count } parte do ficheiro não se pôde ler
    [many] { $count } partes do ficheiro não se puderam ler
   *[other] { $count } partes do ficheiro não se puderam ler
}
library-import-importing = A importar…
# How many are to be added, completed and left out: “3 to add, 1 to complete, 2 left out”.
library-import-counts = { $add } a acrescentar{ $merge ->
        [0] {""}
       *[other] , { $merge } a completar
    }{ $skip ->
        [0] {""}
       *[other] , { $skip } de fora
    }
library-import-failed = A importação falhou.

## The library: the list of references, and what can be done with them.

library-references = Referências
library-unread = Não foi possível ler as referências
library-all-references = Todas as referências
library-count = { $count ->
    [one] { $count } referência
    [many] { $count } referências
   *[other] { $count } referências
}
library-selected = { $count ->
    [one] { $count } referência selecionada
    [many] { $count } referências selecionadas
   *[other] { $count } referências selecionadas
}
library-selected-of = { $count ->
    [one] { $selected } de { $count } referência selecionada
    [many] { $selected } de { $count } referências selecionadas
   *[other] { $selected } de { $count } referências selecionadas
}
library-new-reference = Nova referência
library-search = Procurar
library-search-in = Procurar em { $name }
library-search-clear = Limpar a procura
library-sort = Ordenar
library-sort-author = Por autor
library-sort-year = Por ano
library-sort-title = Por título
library-sort-added = Por data de adição
library-sort-modified = Por data de alteração
# Which way the references are sorted, under what they are sorted by: the words fit what that is.
library-sort-a-z = De A a Z
library-sort-z-a = De Z a A
library-sort-newest = Mais recentes primeiro
library-sort-oldest = Mais antigas primeiro

## The filters, beside the search: what kind of publication, who published it, and when.

library-filters = Filtrar
library-filters-on = { $count ->
    [one] Filtro: { $count } ativo
    [many] Filtro: { $count } ativos
   *[other] Filtro: { $count } ativos
}
library-filter-kind = Tipo
library-filter-publisher = Editora
library-filter-publisher-hint = Parte do nome
library-filter-any-publisher = Qualquer editora
library-filter-year = Ano
library-filter-from = De
library-filter-to = A
library-filter-clear = Limpar os filtros
library-filter-nothing-here = Nada que filtrar aqui.
# When the filters let nothing through.
library-nothing-passes = Nenhuma referência à vista passa os filtros.
library-import-export = Importar e exportar
library-paste = Colar referências…
library-add-pdfs = Acrescentar ficheiros PDF…
library-import-zotero = Importar do Zotero…
library-find-duplicates = Procurar duplicados…
library-map-library = Todas as referências como elementos…
library-map-collection = «{ $name }» como elementos…
library-export-library = Exportar todas as referências…
library-export-collection = Exportar «{ $name }»…
library-export-one = Exportar…
library-export-many = { $count ->
    [one] Exportar { $count } referência…
    [many] Exportar { $count } referências…
   *[other] Exportar { $count } referências…
}
library-export-title = Exportar referências
# What a file of exported references is called, before it is given a name.
library-export-file-references = referências
library-export-file-library = referências
library-exported = { $count ->
    [one] { $count } referência exportada
    [many] { $count } referências exportadas
   *[other] { $count } referências exportadas
}
library-export-failed = A exportação falhou
library-empty = Ainda não há referências
    .text = As referências que aqui se acrescentam ficam disponíveis em todos os documentos. Comece por uma, ou traga as que já tem.
library-collection-empty = Ainda nada nesta coleção
    .text = Arraste referências para aqui, ou acrescente uma nova.
library-nothing-found = Nada encontrado
    .text = Nenhuma referência contém todas estas palavras.
library-open-file = Abrir o ficheiro
library-file-open-failed = Não foi possível abrir o ficheiro
library-add-to-collection = Acrescentar à coleção
library-remove-from = Remover de «{ $name }»
# Copying references as the usual reference style writes them in a bibliography.
library-copy = Copiar
library-copy-key = Copiar a chave de citação
library-copied-key = Copiada «{ $key }»
library-copy-biblatex = Copiar como BibLaTeX
library-copied = Copiado
library-copy-failed = Nada foi copiado
# Said under "Nothing was copied": the reference style made nothing of what was to be copied.
library-copy-nothing-written = O estilo de citação não escreveu nada.
library-delete-one-title = Eliminar «{ $name }»?
library-delete-many-title = { $count ->
    [one] Eliminar { $count } referência?
    [many] Eliminar { $count } referências?
   *[other] Eliminar { $count } referências?
}
# $projects is the number of documents that cite what is deleted, which keep copies of their own.
library-delete-one-message = A referência é eliminada, e sai de todas as coleções.{ $projects ->
        [0] {""}
        [one] {" "}É citada num documento, que guarda uma cópia dela.
        [many] {" "}É citada em { $projects } documentos, que guardam uma cópia dela.
       *[other] {" "}É citada em { $projects } documentos, que guardam uma cópia dela.
    }
library-delete-many-message = São eliminadas, e saem de todas as coleções.{ $projects ->
        [0] {""}
        [one] {" "}Um documento que cita algumas delas guarda uma cópia dessas.
        [many] {" "}{ $projects } documentos que citam algumas delas guardam uma cópia dessas.
       *[other] {" "}{ $projects } documentos que citam algumas delas guardam uma cópia dessas.
    }
# Said after the message above, where what is deleted has files.
library-delete-files = { $files ->
        [one] Um ficheiro pertence ao que é eliminado. Fica entre os seus ficheiros, a não ser que o elimine também.
        [many] { $files } ficheiros pertencem ao que é eliminado. Ficam entre os seus ficheiros, a não ser que os elimine também.
       *[other] { $files } ficheiros pertencem ao que é eliminado. Ficam entre os seus ficheiros, a não ser que os elimine também.
    } Um ficheiro que outra referência tem fica em qualquer caso.
library-delete-keep-files = Eliminar, manter os ficheiros
library-delete-failed = Não foi possível eliminar as referências
library-not-done = Não foi possível fazer isso

## Collections.

library-collections = Coleções
# The documents that cite a work, in its pane.
library-cited-in = Citada em
library-not-cited = Não é citada em nenhum documento.
library-cited-reading = A ler os documentos…
library-collections-hint = As coleções reúnem referências para um assunto ou um trabalho. Uma referência pode estar em quantas se quiser.
library-collection-new = Nova coleção
library-collection-new-inside = Nova coleção dentro
library-collection-new-under = Nova coleção em «{ $name }»
library-collection-move-to = Mover para
library-collection-name = Nome da coleção
library-collection-name-failed = Não foi possível dar nome à coleção
library-collection-expand = Expandir
library-collection-collapse = Recolher
library-collection-to-top = Mover para o nível de cima
library-collection-move-failed = Não foi possível mover a coleção
library-collection-added = { $count ->
    [one] { $count } referência acrescentada a «{ $name }»
    [many] { $count } referências acrescentadas a «{ $name }»
   *[other] { $count } referências acrescentadas a «{ $name }»
}
library-collection-already = Já está em «{ $name }»
library-collection-delete = Eliminar a coleção
library-collection-delete-title = Eliminar a coleção «{ $name }»?
# The number is that of the collections inside the one that is deleted.
library-collection-delete-message = { $inside ->
    [0] As próprias referências ficam.
   *[other] As coleções dentro dela são eliminadas também. As próprias referências ficam.
}
library-collection-delete-failed = Não foi possível eliminar a coleção
library-collection-count = { $count ->
    [one] { $count } coleção
    [many] { $count } coleções
   *[other] { $count } coleções
}

## The library, or a collection, as elements: a tree of elements at the top of a document, new or chosen.

library-map-title-library = Todas as referências como elementos
library-map-title-collection = Uma coleção como elementos
# The name a document made of the whole library is given.
library-map-library-name = Referências
library-map-name = Nome
library-map-name-hint = O nome do elemento do topo, e de um novo documento feito para ele.
library-map-into = Para o documento
library-map-new-project = Um novo documento, com o seu nome
library-map-what-library = As coleções tornam-se elementos, encaixadas como estão, e cada referência um elemento sob a sua coleção, cujo texto é uma citação dela. As referências que não estão em nenhuma coleção ficam no topo.
library-map-what-collection = As coleções dentro dela tornam-se elementos, encaixadas como estão, e cada referência um elemento sob a sua coleção, cujo texto é uma citação dela.
# What they are made of, under the number of them.
library-map-collections = { $count ->
    [one] Coleção
    [many] Coleções
   *[other] Coleções
}
library-map-references = { $count ->
    [one] Referência
    [many] Referências
   *[other] Referências
}
library-map-nothing = Não há referências de que fazer elementos.
library-map-make = Fazer os elementos
library-map-making = A fazer os elementos…
library-map-failed = Não foi possível fazer os elementos.

## Bringing references in, from anywhere in the application.

library-files = { $count ->
    [one] { $count } ficheiro
    [many] { $count } ficheiros
   *[other] { $count } ficheiros
}
library-open-failed = Não foi possível abrir a referência
library-known = { $count ->
    [one] Já a tem
    [many] Já as tem
   *[other] Já as tem
}
library-nothing-to-import = Nada que importar
library-none-found = Não se encontraram referências.
library-import-kinds = As referências leem-se de ficheiros .bib, e fazem-se de ficheiros PDF.
library-filter-bib = BibLaTeX e BibTeX
library-filter-all = Todos os ficheiros
library-files-read-failed = { $count ->
    [one] Não foi possível ler o ficheiro
    [many] Não foi possível ler os ficheiros
   *[other] Não foi possível ler os ficheiros
}
library-text-read-failed = Não foi possível ler o texto
library-add-pdfs-title = Acrescentar ficheiros PDF
library-pdfs-working = { $count ->
    [one] A averiguar o que o ficheiro é…
    [many] A averiguar o que { $count } ficheiros são…
   *[other] A averiguar o que { $count } ficheiros são…
}
# While PDF files are found out about, one after another.
library-pdfs-progress = { $done } de { $count }: { $name }
library-stop = Parar
# What came of an import, as a list: “3 references added, 1 completed, 2 files stored”.
library-imported-added = { $count ->
    [one] { $count } referência acrescentada
    [many] { $count } referências acrescentadas
   *[other] { $count } referências acrescentadas
}
library-imported-completed = { $count ->
    [one] { $count } completada
    [many] { $count } completadas
   *[other] { $count } completadas
}
library-imported-skipped = { $count } que já tinha
library-imported-files = { $count ->
    [one] { $count } ficheiro guardado
    [many] { $count } ficheiros guardados
   *[other] { $count } ficheiros guardados
}
library-imported-nothing = Nada foi alterado
library-paste-title = Colar referências
library-paste-subtitle = BibLaTeX ou BibTeX, tantas entradas quantas quiser
library-paste-continue = Continuar
library-source-label = Código BibLaTeX

## Importing from Zotero.

library-zotero-title = Importar do Zotero
# The file is the database of Zotero, zotero.sqlite, shown as code.
library-zotero-not-found = Não se encontrou nenhum Zotero neste computador, nos lugares onde costuma guardar os dados. Se os guarda noutro lado, mostre onde: a pasta que contém { $file }.
library-zotero-lead = O que se importa é copiado para aqui, com os seus ficheiros. O Zotero é apenas lido, e nada nele se altera; pode estar aberto entretanto.
library-zotero-look = Procurar o Zotero neste computador
library-zotero-choose = A pasta de dados do Zotero
library-zotero-none-there = Aí não há nenhum Zotero.
library-zotero-unread = Não foi possível ler o Zotero.
# Looking in the places where Zotero usually keeps its data failed; the reason is shown under it.
library-zotero-find-failed = Não foi possível percorrer os lugares onde o Zotero costuma guardar os seus dados. Se sabe onde os guarda, mostre onde.
library-zotero-collections-unread = Não foi possível ler as coleções, por isso importa-se tudo: { $reason }
library-zotero-library = Biblioteca
# A library of Zotero, with the number of its references.
library-zotero-library-option = { $name } ({ $count })
library-zotero-my-library = A minha biblioteca
library-zotero-what = O que importar
library-zotero-everything = Tudo
library-zotero-with-files = Com os ficheiros anexos
library-zotero-with-notes = Com as notas, como anotações
library-zotero-elsewhere = Outro lugar…
library-zotero-show-where = Mostrar onde…
library-zotero-reading = A ler…
library-zotero-read = { $count ->
    [0] Ler
    [one] Ler { $count } referência
    [many] Ler { $count } referências
   *[other] Ler { $count } referências
}

## Writing a reference.

library-dialog-edit = Alterar a referência
library-dialog-add = Acrescentar uma referência
library-dialog-back = Voltar ao formulário
library-dialog-open-failed = Não foi possível abrir a referência.
library-dialog-save-failed = Não foi possível guardar a referência.
# The entry as BibLaTeX, as against the form.
library-source = Código
library-source-unread = Não foi possível ler o código.

## A reference, beside the list.

library-pane-label = Referência
library-pane-more = Mais
library-pane-saved = Guardada
library-pane-editing = A alterar…
library-pane-not-saved = Não guardada
library-pane-unread = Não foi possível ler a referência.
library-pane-save-failed = Não foi possível guardar as alterações.
library-pane-files = Ficheiros
library-pane-attach = Anexar
library-pane-attach-title = Anexar ficheiros
library-pane-attach-failed = Não foi possível anexar o ficheiro
library-pane-attach-many-title = Anexar { $count } ficheiros a «{ $title }»?
library-pane-attach-many-message = Cada um torna-se um ficheiro desta referência. Para dar muitos ficheiros cada um à sua referência, percorra-os entre os ficheiros.
library-pane-attach-many = Anexar { $count } ficheiros
library-pane-add-files = Acrescentar de Ficheiros…
library-pane-add-files-title = Acrescentar ficheiros a «{ $title }»
library-pane-unassign-all = Remover todos os { $count } desta referência
library-pane-unassign-all-title = Remover todos os { $count } ficheiros de «{ $title }»?
library-pane-unassign-all-message = Ficam entre os seus ficheiros, onde podem ser encontrados e dados a outras referências. Só daí são eliminados.
library-pane-unassign-all-confirm = Remover { $count } ficheiros
# Of a file that is attached, and not where it should be.
library-pane-missing = em falta
library-pane-no-files = Sem ficheiros. Anexe um PDF, ou largue um aqui.
library-pane-detach-failed = Não foi possível remover o ficheiro
library-pane-unassign = Remover desta referência
library-pane-unassign-title = Remover «{ $name }» desta referência?
library-pane-unassign-message = Fica entre os seus ficheiros, onde pode ser encontrado e dado a outra referência. Só daí é eliminado.
library-pane-leave-collection = Remover de { $name }
library-pane-duplicate = Duplicar
library-pane-edit-source = Alterar o código…
library-pane-source-subtitle = BibLaTeX
library-pane-source-failed = Não foi possível mostrar o código
library-pane-added = Acrescentada a { $date }
library-pane-added-changed = Acrescentada a { $added } · alterada a { $changed }

## Looking up a reference.

library-lookup-placeholder = Consultar: um DOI, um ISBN, ou palavras do título e do autor
library-lookup-label = Consultar uma referência
library-lookup-failed = Não foi possível consultar nada.
# Where the reference came from: a service such as Crossref.
library-lookup-filled = Preenchida a partir de { $source }.
library-lookup-filled-empty = Só os campos que ainda estavam vazios foram preenchidos a partir de { $source }, pois entretanto escreveu nos outros.
library-lookup-fill-all = Preencher com tudo o que tem
library-lookup-others = { $count ->
    [one] { $count } outro registo
    [many] { $count } outros registos
   *[other] { $count } outros registos
}
library-lookup-scope = Tipo
library-lookup-any = Qualquer coisa
library-lookup-books = Livros
library-lookup-articles = Artigos
library-lookup-none = Nada se encontrou. Menos palavras podem encontrar mais: o apelido do autor e uma ou duas palavras do título.
# What was asked for: a DOI, an ISBN, a number of arXiv or of PubMed.
library-lookup-unknown = Nada se sabe deste { $kind ->
        [doi] DOI
        [isbn] ISBN
        [arxiv] número do arXiv
       *[pmid] número do PubMed
    } onde foi perguntado. A referência pode escrever-se à mão, abaixo.

## What the writer writes about a work.

library-notes = Notas
library-notes-yours = As suas notas
library-notes-on-work = As suas notas sobre esta obra
library-notes-read = Ler as suas notas
library-notes-write = Escrever uma nota
library-notes-write-on-work = Escrever uma nota sobre esta obra
library-notes-not-in-library = Uma referência que não tem
library-notes-this-project = Neste documento
library-notes-all-projects = Em todos os documentos
library-notes-keep-for-all = Guardar para todos os documentos
library-notes-write-for-all = Escrever para todos os documentos
library-notes-carried = A referência veio com o documento, e não está entre as suas. O que aqui se escreve fica com todos os que têm o documento.
library-notes-kept = Guardada com a referência. Acompanha um documento que cite a obra.
library-notes-unread = Não foi possível ler as suas notas
library-notes-unsaved = Não foi possível guardar a sua nota

## The switch at the head of the library: its references, Snippets, which stands in the library's place too, and its files.

## The columns of the library, which can be dragged wider or narrower.

library-resize-detail = Mudar a largura do painel

## Fewer words, stage 2 (agent "chrome")

# Importing a file of references: .bib, BibLaTeX or BibTeX.
library-import-bibtex = Importar Bib(La)TeX…

# The files of a reference in its pane (docs/plans/the-tabs-opened-files-by-their-references-and-a-file-read-in-the-library.md).

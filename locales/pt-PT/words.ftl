# The words of a language made into a document, to be read through and
# mended in Glaukopis, and written back as Fluent files (ADR 0034). In the
# settings of languages, and over such a document. See locales/README.md.

words-title = Fazer um documento de tradução das palavras do Glaukopis
words-hint = Para quem traduz a interface do Glaukopis. Os utilizadores também o podem usar para mudar as palavras da interface, na língua que escolherem, na sua própria instalação do Glaukopis.
words-language = Língua
words-make = Fazer o documento
words-making = A fazê-lo…
words-make-failed = Não foi possível fazer o documento das palavras
# $language is the name of the language: "Norwegian Bokmål".
words-project-name = Palavras: { $language }
words-not-a-project = Este documento não contém palavras do Glaukopis.
words-bar = As palavras do Glaukopis em { $language }. Altere as palavras sob o inglês; o que alterar é escrito de volta como ficheiros Fluent.
words-write = Escrever como ficheiros Fluent…
words-writing = A escrever…
words-write-choose = A pasta dos ficheiros Fluent da língua
words-write-failed = Não foi possível escrever as palavras
# $count is how many messages; $files how many files.
words-written = { $count ->
    [0] Nada foi alterado, e nada foi escrito.
    [one] Uma mensagem foi escrita, em { $files ->
        [one] um ficheiro
        [many] { $files } ficheiros
       *[other] { $files } ficheiros
    }.
    [many] { $count } mensagens foram escritas, em { $files ->
        [one] um ficheiro
        [many] { $files } ficheiros
       *[other] { $files } ficheiros
    }.
   *[other] { $count } mensagens foram escritas, em { $files ->
        [one] um ficheiro
        [many] { $files } ficheiros
       *[other] { $files } ficheiros
    }.
}
words-result-title = As palavras escritas
words-conflicts = Alteradas nos ficheiros desde que o documento foi feito, e deixadas como os ficheiros as têm
words-refused = Não escritas, a corrigir no documento
# $detail says more: the variables it has and must have, the plural forms it lacks.
words-refused-fluent = não é Fluent bem formado: { $detail }
words-refused-variables = as suas variáveis não são as do inglês: { $detail }
words-refused-reference = remete para { $detail }, o que o inglês não faz
words-refused-plurals = as suas formas de plural não são as da língua: { $detail }
words-refused-missing = o inglês não tem essa mensagem, ou o texto da mensagem não foi escrito
words-refused-file = depois disso, não seria possível ler o ficheiro { $detail }

# Putting the changed words to use at once, without a new version of
# Glaukopis (ADR 0035): they are written into the data directory and laid
# over the words Glaukopis came with.
words-use = Usá-las agora
words-using = A pô-las em uso…
words-use-hint = Põe em uso desde já o que alterou, no lugar das palavras com que o Glaukopis veio, sem uma nova versão. Os ficheiros Fluent não são escritos com isto.
words-use-failed = Não foi possível pôr as palavras em uso
# $count is how many messages.
words-used = { $count ->
    [0] Nada foi alterado, e nada foi posto em uso.
    [one] Uma mensagem está agora em uso.
    [many] { $count } mensagens estão agora em uso.
   *[other] { $count } mensagens estão agora em uso.
}
words-used-title = As palavras postas em uso
words-used-refused = Não postas em uso, a corrigir no documento
# $languages are the names of the languages: "English, Norwegian Bokmål".
words-own-in-use = Estão em uso palavras que alterou, no lugar das que vieram com o Glaukopis, para { $languages }.
words-own-remove = Tirá-las
words-own-remove-title = Tirar as palavras que alterou?
words-own-remove-message = As palavras que pôs em uso para { $languages } são tiradas, e voltam a usar-se as que vieram com o Glaukopis. Os documentos das palavras ficam.
words-own-removed = Voltam a usar-se as palavras com que o Glaukopis veio.
words-own-remove-failed = Não foi possível tirar as palavras que alterou

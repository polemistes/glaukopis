# What the core says to the one who uses the application, in English.
# See locales/README.md.

## Errors, as they are shown after what was being done.

error-parse = não foi possível ler { $path }: { $message }
error-not-found = não se encontrou { $what }

## The programs the application works with: Pandoc, Typst, Tesseract.

program-missing = o { $program } não está instalado ou não foi encontrado
# A program that is there, but older than what Glaukopis needs.
program-too-old = Está instalado o { $program } { $version }. O Glaukopis precisa do { $program } { $least } ou mais recente.
program-failed = o { $program } falhou: { $message }
# What a program that failed without a word is said to have done: the status is "exit status: 1".
program-ended = terminou com { $status }
program-stopped = O { $program } foi interrompido.

## What was being done when the system said no, shown before what it said:
## "reading /home/…/library.bib: Permission denied".

io-reading = ao ler { $path }
io-writing = ao escrever { $path }
io-creating = ao criar { $path }
io-creating-directory-in = ao criar uma pasta em { $path }
io-creating-temporary-in = ao criar um ficheiro temporário em { $path }
io-creating-temporary = ao criar uma pasta temporária
io-opening = ao abrir { $path }
io-removing = ao remover { $path }
io-copying = ao copiar { $path }
io-flushing = ao gravar { $path } no disco
io-replacing = ao substituir { $path }
io-backing-up = ao fazer uma cópia de segurança de { $path }
io-setting-aside = ao pôr de lado { $path }
io-storing = ao guardar { $path }
io-no-directory = { $path } não está dentro de uma pasta
# $most is in megabytes.
io-too-large = { $path } tem mais de { $most } MB, o máximo que se lê
io-not-an-archive = { $path } não é um arquivo zip: { $error }

## A file of the application's own that could not be read: it is set aside,
## under its name with the time added, and the application goes on without
## it. Shown at the foot of the window.

# $path is where the file was; $aside the name it has now, in the same folder; $cause what was wrong with it.
core-set-aside = Não foi possível ler { $path }, que foi posto de lado como { $aside } na mesma pasta; o Glaukopis continua sem o que ele continha. O que estava mal: { $cause }

## The network.

network-timeout = { $host } não respondeu a tempo
network-host-not-found = não foi possível encontrar { $host }; há ligação à rede?
network-unreachable = não foi possível chegar a { $host }
network-nothing-there = { $host } não tem nada nesse endereço
network-wait = { $host } pede que se espere antes de perguntar de novo
network-status = { $host } respondeu com um erro ({ $status })
# $most is in megabytes.
network-too-large = { $host } respondeu com mais do que o Glaukopis aceita ({ $most } MB)
network-tls = não foi possível fazer uma ligação segura a { $host }: o seu certificado pode não ser de confiança neste dispositivo, ou algo entre os dois, como um proxy ou uma firewall, está no caminho
network-redirects = { $host } enviou o pedido de um endereço para outro demasiadas vezes
network-stalled = a resposta de { $host } deixou de chegar
network-not-understood = { $host } respondeu de um modo que não se consegue entender
# What else went wrong; what was said of it is in the log of the run.
network-failed = não foi possível consultar { $host }; o registo da sessão diz porquê
# A way of asking, GET or POST, that the application does not use.
network-method = { $method } não é uma forma de pedir que aqui se use

## When the application is opened a second time.

core-in-use-title = O Glaukopis já está aberto
core-in-use = O Glaukopis já está aberto, a trabalhar em { $path }. Só um pode trabalhar aí de cada vez, para que nenhum escreva por cima do que o outro escreveu. Continue no que está aberto.

## When the application cannot start: its data cannot be made or read.

core-start-failed-title = Não foi possível iniciar o Glaukopis
# What went wrong is given after the colon, as "creating /home/…/library: Permission denied".
core-start-failed = Não foi possível iniciar o Glaukopis. O que correu mal: { $error }
# Said after core-start-failed, where the log of the run could be written.
core-start-failed-log = Mais do que aconteceu está no registo da sessão, { $log }

## When something goes wrong inside Glaukopis itself.

# What the program said of itself is given after the colon, in English.
core-worker-panicked = Algo correu mal dentro do próprio Glaukopis, e o que se estava a fazer foi abandonado: { $message }. O registo da sessão tem mais.

## The data folder chosen by the writer (docs/plans/the-data-folder-more-than-one-window-favourites-and-the-copied-space.md).

core-data-cannot-open-title = Não foi possível abrir a pasta
core-data-cannot-open = O Glaukopis guarda tudo em { $path }, que não foi possível abrir: { $error }
core-data-usual = Usar a pasta habitual
core-data-quit = Sair
core-data-move-failed = Tudo fica em { $from }: não foi possível movê-lo para { $to }. { $error }
# A file of the data folder that is not whole where it was copied to.
core-data-not-copied = { $path } não foi copiado por inteiro.
core-data-inside = { $to } está dentro de { $from }, ou { $from } dentro dela.

# Said in place of the window where the data folder was written by a later version than this one. Glaukopis then ends, with nothing changed.
core-data-later = A pasta de dados foi escrita por uma versão posterior do Glaukopis. Atualize o Glaukopis para a abrir.

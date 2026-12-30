# The synchronization between the writer's devices, computers and phones, in
# English: its section in the settings, and what is told when a document was
# written in on two devices apart. See locales/README.md.

sync-title = Sincronização
sync-about = Os documentos, as referências, os ficheiros e as definições são sincronizados entre dispositivos.
# Under the heading on a device that takes the Inbox only, a phone.
sync-about-inbox = A Caixa de entrada será aqui a mesma que nos seus computadores.

## Before it is on.

sync-server = Servidor
sync-computer-name = Nome deste dispositivo
# The choice between the two ways of beginning, as a screen reader names it.
sync-how = Como este dispositivo começa
sync-how-start = Começar aqui
sync-how-join = Juntar-se com um código
sync-password = Palavra-passe do servidor
sync-code = Código
sync-start = Começar a sincronizar
sync-starting = A começar…
sync-join = Juntar-se
sync-joining = A juntar-se…
sync-unreachable = Não foi possível chegar ao servidor.

## While it is on.

sync-working = A sincronizar…
# $when is how long ago, as "just now", "3 minutes ago" or "12 March".
sync-last = Última sincronização: { $when }
sync-never = Ainda não sincronizado
sync-offline = Não é possível chegar ao servidor. O que aqui se escreve fica guardado, e é enviado quando for possível.
sync-refused = A sincronização parou neste dispositivo
sync-now = Sincronizar agora
sync-computers = Dispositivos
sync-this-computer = { $name } (este dispositivo)
# $when is how long ago, as "just now", "3 minutes ago" or "12 March".
sync-seen = Visto pela última vez: { $when }
sync-computers-unread = Não foi possível perguntar ao servidor que dispositivos há.
sync-add = Acrescentar um dispositivo…
# $join is the name of the choice the other device makes, shown in italics; $until is a time of day.
sync-code-hint = Escreva o código no outro dispositivo, com { $join }, em Sincronização, nas definições dele. Pode usar-se uma vez, até às { $until }.
sync-code-failed = Não foi possível fazer um código.
sync-rename-title = Mudar o nome do dispositivo
sync-remove-title = Remover «{ $name }»?
sync-remove-message = Deixa de ser sincronizado. O que está nele fica lá.
# $why is what went wrong, a sentence of its own.
sync-remove-failed = Não foi possível remover «{ $name }». { $why }
sync-stop = Parar a sincronização neste dispositivo
sync-stop-title = Parar a sincronização neste dispositivo?
sync-stop-message = O que está neste dispositivo fica aqui como está. O que se escreve nos seus outros dispositivos deixa de chegar aqui, e o que se escreve aqui deixa de ir para eles.
sync-stop-message-alone = O que está neste dispositivo fica aqui como está. É o único dispositivo sincronizado, por isso nada fica no servidor.
# Where the device that stops is the last, and takes the Inbox only, a phone: what the server keeps of the rest goes too.
sync-stop-message-alone-inbox = A Caixa de entrada fica aqui como está. É o único dispositivo sincronizado, por isso nada fica no servidor. Os seus outros documentos, as suas referências e os seus ficheiros não estão neste dispositivo: o que o servidor guarda deles é eliminado.
sync-stop-confirm = Parar a sincronização
sync-stop-failed = Não foi possível parar a sincronização

## What the server takes, as it says.
# A size the server takes, in megabytes (MB) and gigabytes (GB) of 1024 megabytes; $size is a number written in the way of the language.
sync-size-megabytes = { $size } MB
sync-size-gigabytes = { $size } GB
# Under the server's address. $file, $files and $document are sizes such as "50 MB": the most one file may hold, all files together, and one document's text and history.
sync-limits-devices = Entre os seus dispositivos: um ficheiro até { $file }, todos os ficheiros até { $files }, um documento até { $document }.
# Under the line above, of the same server, for documents shared with others through it.
sync-limits-shared = Documentos partilhados: um ficheiro até { $file }, todos os ficheiros de um documento até { $files }, o seu texto e histórico até { $document }.
# Under the address of another server that documents are shared through.
sync-limits-documents = Um ficheiro até { $file }, todos os ficheiros de um documento até { $files }, o seu texto e histórico até { $document }.
# A heading over the other servers that documents are shared through, each with what it takes.
sync-shared-servers = Servidores de documentos partilhados

## Written apart.

sync-apart = Escreveu-se em «{ $name }» em dois dispositivos enquanto estavam separados.
sync-apart-show = Mostrar as alterações
sync-apart-no-history = O seu histórico não é guardado, por isso não é possível mostrar as alterações. O documento como estava antes está entre as suas versões anteriores.
sync-apart-earlier = Versões anteriores
# The moment the review of such a document goes from, as the review names it: Since “the devices met”.
sync-apart-moment = o encontro dos dispositivos

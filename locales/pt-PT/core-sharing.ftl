# What the core says of sharing documents through a server, in English.
# See locales/README.md.

## The address of a server, as it was typed.

core-sharing-enter-address = Escreva o endereço do servidor.
core-sharing-no-spaces = O endereço de um servidor não tem espaços.
# The scheme is what was typed before "://".
core-sharing-scheme = Um servidor alcança-se por http ou https, não por «{ $scheme }».
core-sharing-not-an-address = Isso não parece o endereço de um servidor.
core-sharing-no-server = Não há nenhum servidor Glaukopis em { $host }. Confirme o endereço com quem o deu.
core-sharing-no-answer-behind = { $host } existe, mas o servidor por detrás dele não responde
core-sharing-newer = O servidor é mais recente do que esta versão do Glaukopis, que tem de ser atualizada para o usar.

## What the server refuses, by its kind.

core-sharing-no-room = O documento já não está no servidor.
core-sharing-not-admitted = O servidor já não admite esta cópia do documento.
core-sharing-not-owner = Só o proprietário pode fazer isto.
core-sharing-bad-code = O código não é válido. Pode ter sido mal escrito, já usado, retirado, ou ter expirado.
core-sharing-exists = O documento já está no servidor.
core-sharing-full = O servidor tem tantos documentos quantos está definido para ter.
core-sharing-password-asked = Este servidor pede uma palavra-passe a quem partilha documentos através dele.
core-sharing-password-wrong = A palavra-passe não é a que o servidor pede.
core-sharing-too-many = Fizeram-se demasiadas tentativas daqui. Tente de novo dentro de dez minutos.
core-sharing-no-file = O servidor não tem a imagem.
core-sharing-server-error = { $host } respondeu com um erro.

## What the server says in its own words, which are English, where the
## application knows them.

core-sharing-no-name = O documento não tem nome.
core-sharing-bad-id = O identificador do documento não é um que o servidor possa usar.
core-sharing-many-invitations = Já há cinquenta convites em aberto; retire alguns.
core-sharing-no-collaborator = Esse colaborador não existe.
core-sharing-not-whole = O ficheiro não chegou inteiro.
core-sharing-bad-file-name = Um ficheiro é nomeado pelo SHA-256 do que contém: 64 caracteres, cada um de 0 a 9 ou de a a f.
core-sharing-not-as-named = O que foi enviado não é o que o seu nome diz: o seu SHA-256 é outro.
# The most is in the server's words: "25 MB".
core-sharing-file-too-large = O ficheiro é maior do que este servidor aceita: um ficheiro pode ter { $most } no máximo.
core-sharing-project-full = Não há espaço para o ficheiro: neste servidor, os ficheiros de um documento podem ter, todos juntos, { $most } no máximo.

## What the server refuses of the synchronization of a writer's own
## devices, which it keeps together as what it calls a home.

core-sharing-no-home = O servidor já não guarda o que estes dispositivos sincronizam.
# The texts of a document, the snippets or the library use something this version does not know.
core-sharing-later = Algo foi escrito noutro dispositivo por uma versão posterior do Glaukopis. Atualize-o também neste para sincronizar.
core-sharing-home-not-admitted = O servidor já não deixa entrar este dispositivo: pode ter sido retirado dos que são sincronizados.
core-sharing-home-full = O servidor sincroniza os dispositivos de tantos escritores quantos está definido para ter.
core-sharing-many-computers = Já há dezasseis dispositivos sincronizados, o máximo; retire um primeiro.
core-sharing-many-codes = Já há cinco códigos abertos; anule um.
core-sharing-no-computer = Esse dispositivo não está entre os que são sincronizados.
core-sharing-no-computer-name = O dispositivo não tem nome.
core-sharing-bad-kind = O tipo de um documento escreve-se com uma a dezasseis letras minúsculas.
core-sharing-bad-document = O identificador do documento não é um que o servidor possa usar.
core-sharing-many-documents = O servidor guarda tantos documentos destes dispositivos quantos pode.
core-sharing-not-an-exchange = O servidor não conseguiu ler o que foi enviado.
core-sharing-unreadable-change = Não foi possível ler uma alteração que foi enviada.
core-sharing-document-too-large = Um documento, as referências ou os ficheiros ficariam maiores do que este servidor guarda.
# The most is in the server's words: "10 GB".
core-sharing-home-files-full = Não há espaço para o ficheiro: neste servidor, os ficheiros sincronizados podem ter, todos juntos, { $most } no máximo.

## The pictures of the figures, which are sent and fetched one by one.

core-sharing-picture-too-large = { $host } não aceita uma imagem tão grande como esta.
core-sharing-picture-larger = Uma imagem é maior do que { $host } aceita ({ $most } MB no máximo), e não chega aos outros.
core-sharing-picture-not-sent = Não foi possível enviar uma imagem: { $error }.
core-sharing-picture-says = Uma imagem com metadados não foi enviada: { $name }.
core-sharing-picture-not-fetched = Não foi possível obter uma imagem: { $error }.
# The server gave a picture whose content is not what its name says: damaged on the way or where the server keeps it.
core-sharing-picture-not-as-listed = Um ficheiro que { $host } deu não é o que tinha enumerado: danificou-se pelo caminho ou onde está guardado.
# The fonts that a document has with it. $name: the name of the file.
core-sharing-font-larger = A fonte { $name } é maior do que { $host } aceita ({ $most } MB no máximo), e não chega aos outros.
core-sharing-font-not-sent = Não foi possível enviar a fonte { $name }: { $error }.
core-sharing-font-not-fetched = Não foi possível obter a fonte { $name }: { $error }.

## Publishing and joining.

core-sharing-shared-already = O documento já está partilhado.
core-sharing-own-code = O código é de «{ $name }», que é partilhado a partir deste computador: já o tem.

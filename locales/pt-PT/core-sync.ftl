# What the core says of synchronization between the writer's devices, in English.
# See locales/README.md.

## What is on disk.

# Bytes that should be a change to a document and cannot be read as one. The
# reason is the library's, in English.
core-sync-not-a-change = Não é possível ler uma alteração a um documento: { $why }

## The server.

core-sync-old-server = O servidor em { $host } é mais antigo do que esta versão do Glaukopis e não sabe sincronizar. É preciso atualizá-lo.
core-sync-refused = O servidor já não deixa entrar este dispositivo. Foi retirado dos que são sincronizados, ou já nada deles está guardado no servidor.
# Said on a device whose version of Glaukopis is older than the form of something that is synchronized: the synchronization has stopped on it, as a whole, until Glaukopis is updated there. The words are the owner's.
core-sync-update-needed = É preciso atualizar para sincronizar.

## Turning it on, and the devices.

core-sync-not-on = Este dispositivo não está sincronizado.
core-sync-already = Este dispositivo já está sincronizado.
core-sync-needs-name = Dê um nome a este dispositivo.
core-sync-remove-self = Este dispositivo retira-se parando aqui a sincronização.

## What could not be synchronized. The reason is a sentence of its own.

core-sync-problem-project = Não foi possível sincronizar «{ $name }». { $why }
core-sync-problem-notebook = Não foi possível sincronizar o que foi recolhido. { $why }
core-sync-problem-library = Não foi possível sincronizar as referências e os ficheiros. { $why }
# A file of the library, by the name it has there.
core-sync-file-too-large = «{ $name }» é maior do que o servidor aceita ({ $most } MB no máximo), e não está nos seus outros dispositivos.
# The server has no room for more files: how many files on this device were not sent for that, those of the snippets apart (core-sync-server-full-notes). Said for as long as it is so.
core-sync-server-full = { $count ->
    [one] O servidor está cheio. Um ficheiro não está nos seus outros dispositivos.
    [many] O servidor está cheio. { $count } ficheiros não estão nos seus outros dispositivos.
   *[other] O servidor está cheio. { $count } ficheiros não estão nos seus outros dispositivos.
}
# The same of the files of what was collected, pictures above all, said before the others.
core-sync-server-full-notes = { $count ->
    [one] O servidor está cheio. Um ficheiro do que recolheu não está nos seus outros dispositivos.
    [many] O servidor está cheio. { $count } ficheiros do que recolheu não estão nos seus outros dispositivos.
   *[other] O servidor está cheio. { $count } ficheiros do que recolheu não estão nos seus outros dispositivos.
}
core-sync-file-not-sent = Não foi possível enviar «{ $name }» para o servidor. { $why }
core-sync-file-not-fetched = Não foi possível obter «{ $name }» do servidor. { $why }
core-sync-file-not-as-named = O que o servidor deu não é o ficheiro que foi pedido: danificou-se pelo caminho ou onde está guardado.
# The name of a document that came from another device and says no name of its own.
core-sync-unnamed = Sem título

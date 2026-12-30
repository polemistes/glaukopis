# What the core says of synchronization between the writer's devices, in English.
# See locales/README.md.

## What is on disk.

# Bytes that should be a change to a document and cannot be read as one. The
# reason is the library's, in English.
core-sync-not-a-change = No se puede leer un cambio de un documento: { $why }

## The server.

core-sync-old-server = El servidor de { $host } es más antiguo que esta versión de Glaukopis y no puede sincronizar. Hay que actualizarlo.
core-sync-refused = El servidor ya no deja entrar a este dispositivo. Se quitó de los que se sincronizan, o en el servidor ya no se guarda nada de ellos.
# Said on a device whose version of Glaukopis is older than the form of something that is synchronized: the synchronization has stopped on it, as a whole, until Glaukopis is updated there. The words are the owner's.
core-sync-update-needed = Hay que actualizar para sincronizar.

## Turning it on, and the devices.

core-sync-not-on = Este dispositivo no está sincronizado.
core-sync-already = Este dispositivo ya está sincronizado.
core-sync-needs-name = Dé un nombre a este dispositivo.
core-sync-remove-self = Para quitar este dispositivo, detenga la sincronización aquí.

## What could not be synchronized. The reason is a sentence of its own.

core-sync-problem-project = No se pudo sincronizar «{ $name }». { $why }
core-sync-problem-notebook = No se pudo sincronizar lo que se había reunido. { $why }
core-sync-problem-library = No se pudieron sincronizar las referencias y los archivos. { $why }
# A file of the library, by the name it has there.
core-sync-file-too-large = «{ $name }» es más grande de lo que admite el servidor ({ $most } MB como máximo), y no está en sus otros dispositivos.
# The server has no room for more files: how many files on this device were not sent for that, those of the snippets apart (core-sync-server-full-notes). Said for as long as it is so.
core-sync-server-full = { $count ->
    [one] El servidor está lleno. Un archivo no está en sus otros dispositivos.
    [many] El servidor está lleno. { $count } de archivos no están en sus otros dispositivos.
   *[other] El servidor está lleno. { $count } archivos no están en sus otros dispositivos.
}
# The same of the files of what was collected, pictures above all, said before the others.
core-sync-server-full-notes = { $count ->
    [one] El servidor está lleno. Un archivo de lo que usted reunió no está en sus otros dispositivos.
    [many] El servidor está lleno. { $count } de archivos de lo que usted reunió no están en sus otros dispositivos.
   *[other] El servidor está lleno. { $count } archivos de lo que usted reunió no están en sus otros dispositivos.
}
core-sync-file-not-sent = No se pudo enviar «{ $name }» al servidor. { $why }
core-sync-file-not-fetched = No se pudo obtener «{ $name }» del servidor. { $why }
core-sync-file-not-as-named = Lo que dio el servidor no es el archivo que se pidió: se dañó por el camino o donde se guarda.
# The name of a document that came from another device and says no name of its own.
core-sync-unnamed = Sin título

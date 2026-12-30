# The synchronization between the writer's devices, computers and phones, in
# English: its section in the settings, and what is told when a document was
# written in on two devices apart. See locales/README.md.

sync-title = Sincronización
sync-about = Los documentos, las referencias, los archivos y sus ajustes se sincronizarán entre los dispositivos.
# Under the heading on a device that takes the Inbox only, a phone.
sync-about-inbox = La Bandeja de entrada será aquí la misma que en sus equipos.

## Before it is on.

sync-server = Servidor
sync-computer-name = Nombre de este dispositivo
# The choice between the two ways of beginning, as a screen reader names it.
sync-how = Cómo empieza este dispositivo
sync-how-start = Empezar aquí
sync-how-join = Unirse con un código
sync-password = Contraseña del servidor
sync-code = Código
sync-start = Empezar a sincronizar
sync-starting = Empezando…
sync-join = Unirse
sync-joining = Uniéndose…
sync-unreachable = No se pudo conectar con el servidor.

## While it is on.

sync-working = Sincronizando…
# $when is how long ago, as "just now", "3 minutes ago" or "12 March".
sync-last = Última sincronización: { $when }
sync-never = Aún sin sincronizar
sync-offline = No se puede conectar con el servidor. Lo que se escribe aquí se guarda, y se envía cuando se pueda.
sync-refused = La sincronización se ha detenido en este dispositivo
sync-now = Sincronizar ahora
sync-computers = Dispositivos
sync-this-computer = { $name } (este dispositivo)
# $when is how long ago, as "just now", "3 minutes ago" or "12 March".
sync-seen = Última conexión: { $when }
sync-computers-unread = No se pudo preguntar al servidor qué dispositivos hay.
sync-add = Añadir un dispositivo…
# $join is the name of the choice the other device makes, shown in italics; $until is a time of day.
sync-code-hint = Escriba el código en el otro dispositivo, con { $join } en Sincronización, en sus ajustes. Se puede usar una vez, hasta las { $until }.
sync-code-failed = No se pudo crear un código.
sync-rename-title = Renombrar el dispositivo
sync-remove-title = ¿Quitar «{ $name }»?
sync-remove-message = Deja de sincronizarse. Lo que hay en él se queda allí.
# $why is what went wrong, a sentence of its own.
sync-remove-failed = No se pudo quitar «{ $name }». { $why }
sync-stop = Dejar de sincronizar en este dispositivo
sync-stop-title = ¿Dejar de sincronizar en este dispositivo?
sync-stop-message = Lo que hay en este dispositivo se queda aquí como está. Lo que se escriba en sus otros dispositivos ya no llega aquí, y lo que se escriba aquí ya no llega a ellos.
sync-stop-message-alone = Lo que hay en este dispositivo se queda aquí como está. Es el único dispositivo que se sincroniza, así que no queda nada en el servidor.
# Where the device that stops is the last, and takes the Inbox only, a phone: what the server keeps of the rest goes too.
sync-stop-message-alone-inbox = La Bandeja de entrada se queda aquí como está. Es el único dispositivo que se sincroniza, así que no queda nada en el servidor. Sus demás documentos, sus referencias y sus archivos no están en este dispositivo: lo que el servidor guarda de ellos se elimina.
sync-stop-confirm = Dejar de sincronizar
sync-stop-failed = No se pudo detener la sincronización

## What the server takes, as it says.
# A size the server takes, in megabytes (MB) and gigabytes (GB) of 1024 megabytes; $size is a number written in the way of the language.
sync-size-megabytes = { $size } MB
sync-size-gigabytes = { $size } GB
# Under the server's address. $file, $files and $document are sizes such as "50 MB": the most one file may hold, all files together, and one document's text and history.
sync-limits-devices = Entre sus dispositivos: un archivo hasta { $file }, todos los archivos hasta { $files }, un documento hasta { $document }.
# Under the line above, of the same server, for documents shared with others through it.
sync-limits-shared = Documentos compartidos: un archivo hasta { $file }, todos los archivos de un documento hasta { $files }, su texto e historial hasta { $document }.
# Under the address of another server that documents are shared through.
sync-limits-documents = Un archivo hasta { $file }, todos los archivos de un documento hasta { $files }, su texto e historial hasta { $document }.
# A heading over the other servers that documents are shared through, each with what it takes.
sync-shared-servers = Servidores de los documentos compartidos

## Written apart.

sync-apart = En «{ $name }» se escribió en dos dispositivos mientras estaban separados.
sync-apart-show = Mostrar los cambios
sync-apart-no-history = Su historial no se guarda, así que no se pueden mostrar los cambios. El documento como estaba antes se encuentra entre sus versiones anteriores.
sync-apart-earlier = Versiones anteriores
# The moment the review of such a document goes from, as the review names it: Since “the devices met”.
sync-apart-moment = que los dispositivos se encontraron

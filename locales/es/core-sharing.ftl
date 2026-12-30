# What the core says of sharing documents through a server, in English.
# See locales/README.md.

## The address of a server, as it was typed.

core-sharing-enter-address = Escriba la dirección del servidor.
core-sharing-no-spaces = La dirección de un servidor no lleva espacios.
# The scheme is what was typed before "://".
core-sharing-scheme = A un servidor se llega por http o https, no por «{ $scheme }».
core-sharing-not-an-address = Eso no parece la dirección de un servidor.
core-sharing-no-server = No hay ningún servidor de Glaukopis en { $host }. Compruebe la dirección con quien se la dio.
core-sharing-no-answer-behind = { $host } existe, pero el servidor que hay detrás no responde
core-sharing-newer = El servidor es más nuevo que esta versión de Glaukopis, que hay que actualizar para usarlo.

## What the server refuses, by its kind.

core-sharing-no-room = El documento ya no está en el servidor.
core-sharing-not-admitted = El servidor ya no admite esta copia del documento.
core-sharing-not-owner = Solo el propietario puede hacer esto.
core-sharing-bad-code = El código no es válido. Puede estar mal escrito, haberse usado ya, haberse retirado o haber caducado.
core-sharing-exists = El documento ya está en el servidor.
core-sharing-full = El servidor ya tiene todos los documentos que admite.
core-sharing-password-asked = Este servidor pide una contraseña a quienes comparten documentos a través de él.
core-sharing-password-wrong = La contraseña no es la que pide el servidor.
core-sharing-too-many = Se han hecho demasiados intentos desde aquí. Inténtelo de nuevo dentro de diez minutos.
core-sharing-no-file = El servidor no tiene la imagen.
core-sharing-server-error = { $host } respondió con un error.

## What the server says in its own words, which are English, where the
## application knows them.

core-sharing-no-name = El documento no tiene nombre.
core-sharing-bad-id = El identificador del documento no es uno que el servidor pueda usar.
core-sharing-many-invitations = Ya hay cincuenta invitaciones abiertas; retire algunas.
core-sharing-no-collaborator = No hay tal colaborador.
core-sharing-not-whole = El archivo no llegó entero.
core-sharing-bad-file-name = El nombre de un archivo es el SHA-256 de lo que contiene: 64 caracteres, cada uno de 0 a 9 o de a a f.
core-sharing-not-as-named = Lo que se envió no es lo que dice su nombre: su SHA-256 es otro.
# The most is in the server's words: "25 MB".
core-sharing-file-too-large = El archivo es más grande de lo que admite este servidor: un archivo puede ocupar { $most } como máximo.
core-sharing-project-full = No hay sitio para el archivo: en este servidor, los archivos de un documento pueden ocupar juntos { $most } como máximo.

## What the server refuses of the synchronization of a writer's own
## devices, which it keeps together as what it calls a home.

core-sharing-no-home = El servidor ya no guarda lo que estos dispositivos sincronizan.
# The texts of a document, the snippets or the library use something this version does not know.
core-sharing-later = Una versión posterior de Glaukopis escribió algo en otro dispositivo. Actualice este para sincronizarlo.
core-sharing-home-not-admitted = El servidor ya no deja entrar a este dispositivo: puede que se haya quitado de los que se sincronizan.
core-sharing-home-full = El servidor ya sincroniza los dispositivos de tantas personas como admite.
core-sharing-many-computers = Ya se sincronizan dieciséis dispositivos, que es el máximo; quite uno primero.
core-sharing-many-codes = Ya hay cinco códigos abiertos; retire uno.
core-sharing-no-computer = No hay tal dispositivo entre los que se sincronizan.
core-sharing-no-computer-name = El dispositivo no tiene nombre.
core-sharing-bad-kind = El tipo de un documento son de una a dieciséis letras minúsculas.
core-sharing-bad-document = El identificador del documento no es uno que el servidor pueda usar.
core-sharing-many-documents = El servidor ya guarda para estos dispositivos todos los documentos que puede.
core-sharing-not-an-exchange = El servidor no pudo leer lo que se envió.
core-sharing-unreadable-change = No se pudo leer un cambio que se envió.
core-sharing-document-too-large = Un documento, las referencias o los archivos ocuparían más de lo que este servidor guarda.
# The most is in the server's words: "10 GB".
core-sharing-home-files-full = No hay sitio para el archivo: en este servidor, los archivos que se sincronizan pueden ocupar juntos { $most } como máximo.

## The pictures of the figures, which are sent and fetched one by one.

core-sharing-picture-too-large = { $host } no admite una imagen tan grande como esta.
core-sharing-picture-larger = Una imagen es más grande de lo que admite { $host } ({ $most } MB como máximo), y no llega a los demás.
core-sharing-picture-not-sent = No se pudo enviar una imagen: { $error }.
core-sharing-picture-says = No se envió una imagen con metadatos: { $name }.
core-sharing-picture-not-fetched = No se pudo obtener una imagen: { $error }.
# The server gave a picture whose content is not what its name says: damaged on the way or where the server keeps it.
core-sharing-picture-not-as-listed = Un archivo que dio { $host } no es el que anunciaba: se dañó por el camino o donde se guarda.
# The fonts that a document has with it. $name: the name of the file.
core-sharing-font-larger = La fuente { $name } es más grande de lo que admite { $host } ({ $most } MB como máximo), y no llega a los demás.
core-sharing-font-not-sent = No se pudo enviar la fuente { $name }: { $error }.
core-sharing-font-not-fetched = No se pudo obtener la fuente { $name }: { $error }.

## Publishing and joining.

core-sharing-shared-already = El documento ya está compartido.
core-sharing-own-code = El código es de «{ $name }», que se comparte desde este equipo: ya lo tiene.

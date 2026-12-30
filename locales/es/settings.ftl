# The settings.

settings-title = Ajustes
settings-error-system = No se pudo leer algo de la aplicación
settings-error-read = No se pudieron leer los ajustes
settings-error-save = No se pudieron guardar los ajustes
settings-error-fonts = No se pudo hacer la lista de las fuentes de este equipo
settings-error-templates = No se pudo hacer la lista de los tipos de documento
# A damaged file of settings was renamed and left beside where it was; $path is where it is now.
settings-set-aside = No se pudieron leer los ajustes, y se han apartado como { $path }; se usan los predeterminados
settings-set-aside-person = No se pudieron leer los ajustes, y se han apartado como { $path }; se usan los predeterminados, y este dispositivo es una persona nueva en el historial de los documentos

## Appearance

settings-appearance = Apariencia
settings-theme = Colores
settings-theme-system = Como el sistema
settings-theme-light = Claro
settings-theme-dark = Oscuro
# A theme of pastel colours, warm and soft.
settings-theme-mellow = Suave
settings-theme-own = Propios
settings-own = Sus colores
settings-own-paper = Papel
settings-own-ink = Tinta
settings-own-accent = Acento
settings-own-gold = Segundo acento
settings-own-begin = Empezar desde
# The contrast of the ink and of the accent on the paper, as WCAG counts it; 4.5 and 3 are what reads well.
settings-own-weak = Difícil de leer: la tinta está a { $ink } a 1 sobre el papel y el acento a { $accent } a 1; 4,5 y 3 o más se leen bien.
settings-text-size = Tamaño del texto en el editor
settings-editor-font = Fuente del editor
settings-editor-font-default = Como la interfaz (Literata)
# How the text of a document shows how deep each element stands: on the screen only.
# How the text editor shows how deep each element stands: on the screen only.
settings-text-depth = Estructura del documento
settings-text-depth-numbers = Números
settings-text-depth-dots = Puntos
settings-text-depth-indent = Con sangría
# Whether the number a heading will print stands before its name in the text view and the diagram: the outline has it always.
settings-heading-numbers = Números de los encabezados
settings-heading-numbers-printed = Como los imprime el documento
# Every box of the diagram numbered from the element in view, whatever the look prints (record 0083).
settings-heading-numbers-tree = De todos los elementos
settings-heading-numbers-hidden = Ocultos
settings-heading-numbers-text = En la vista de texto
settings-heading-numbers-diagram = En el diagrama
settings-interface-size = Tamaño de la interfaz
# A line of text in the size chosen, which shows the face of the letters; a
# line of Homer's Greek follows it.
# A sentence with every letter of the language's alphabet (a pangram), set in
# the size and the font chosen; where no good pangram is known, the alphabet.
settings-sample = El veloz murciélago hindú comía feliz cardillo y kiwi. La cigüeña tocaba el saxofón detrás del palenque de paja.
# The three levels of the sample of the document structure, the sample sentence under the third.
settings-sample-heading = Encabezado
settings-sample-subheading = Subencabezado
settings-sample-third = Un tercer nivel

## New documents

settings-new-documents = Documentos nuevos

## You

settings-you = Sus datos
settings-first-name = Nombre
settings-last-name = Apellidos
settings-organization = Organización
settings-email = Correo electrónico
settings-orcid = ORCID
settings-orcid-problem = Un ORCID iD son cuatro grupos de cuatro cifras: 0000-0002-1825-0097.
settings-contact-problem = Eso no parece una dirección.
# Whether one's mark of how far one has read in the chat of a shared document is shown to the others.
settings-chat-read = Mostrar a los demás lo que he leído en el chat
settings-chat-read-on = Sí
settings-chat-read-off = No

## Programs: Pandoc and Typst

settings-programs = Programas
settings-pandoc-need = Hace falta para las citas y las fórmulas, y para toda exportación excepto el PDF.
settings-looking = Buscando…
# "need" is what the program is needed for: settings-pandoc-need.
settings-program-missing = No se encontró. { $need } Instálelo con el gestor de paquetes de su sistema, o indique abajo dónde está.
settings-program-old = Más antiguo de lo que necesita Glaukopis: { $least } o más reciente.
# The program found is made for a newer macOS than this Mac has, and is not used. $least is a version of macOS: 14.8.
settings-program-needs-newer-system = El { $program } encontrado necesita macOS { $least } o posterior.
# The field for the path to a program, and the title of the dialog that chooses it.
settings-program-where = Ubicación de { $program }
settings-program-found-by-itself = Encontrado automáticamente
settings-look-again = Volver a buscar
settings-error-programs = No se pudieron buscar los programas

## About

settings-about = Acerca de
settings-licence = Software libre bajo la Licencia Pública General de GNU, versión 3 o posterior. Se entrega sin garantía.
settings-data = Carpeta de datos
# Whether Glaukopis asks at its start, on Windows and macOS, whether a newer version is out (record 0099).
settings-new-versions = Avisarme cuando salga una versión nueva
settings-new-versions-on = Sí
settings-new-versions-off = No
# $version is the newer version, such as 0.2.12.
settings-new-version-out = Ha salido Glaukopis { $version }.
# The button that opens the web page of the installers.
settings-download-page = Página de descarga

## Language

settings-language = Idioma
settings-language-interface = La interfaz
settings-language-system = Como el sistema ({ $language })
settings-language-texts = Idioma de los textos nuevos
# The words of the language chosen for the interface could not be read; it stays in the one it was in.
settings-language-error-load = No se pudieron cargar las palabras de { $language }

## The log of the runs.

settings-logs = El registro

## The settings in plain words, stage 1: the defaults of new documents, and the look chips.

# Whether a new document opens in its diagram or in its text; the choices are the names of the two views.
settings-default-view = Vista predeterminada de los documentos nuevos
settings-default-type = Tipo de documento predeterminado

## The data folder chosen by the writer (docs/plans/the-data-folder-more-than-one-window-favourites-and-the-copied-space.md).

settings-data-change = Cambiar…
settings-data-move = Mover todo a «{ $path }»
settings-data-use = Usar lo que hay en «{ $path }»
settings-data-use-note = Lo que hay ahora en «{ $path }» se queda ahí, sin usarse.
settings-data-not-empty = La carpeta no está vacía.
settings-data-restart = Glaukopis se cierra y se inicia de nuevo.
settings-data-move-button = Mover
settings-data-use-button = Usar
settings-data-copying = Copiando… { $done } de { $count } archivos
settings-data-failed = No se pudo cambiar la carpeta

# The Inbox: what the names of documents made of what comes without a name begin with, what the images cut out are kept as, and Firefox told of the helper of the plugin (record 0102).
settings-inbox = Bandeja de entrada
settings-inbox-prefix = Los nombres empiezan por
# What the images Glaukopis cuts out of a page or a picture are kept as: PNG or JPEG, and for JPEG how good it is.
settings-inbox-images = Formato de las imágenes
settings-inbox-quality = Calidad

settings-firefox-set-up = Firefox está configurado
settings-firefox-not-set-up = Firefox no está configurado
settings-firefox-other = Firefox está configurado para otra instalación de Glaukopis
settings-firefox-set-up-button = Configurar
settings-firefox-remove = Quitar
settings-firefox-unread = No se pudo saber si Firefox está configurado
settings-firefox-not-set-up-error = No se pudo configurar Firefox
settings-firefox-not-removed = No se pudo quitar la configuración de Firefox

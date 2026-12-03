# The page of the phone, in English: the few words that are its own. The
# rest are those of Snippets, the settings, the synchronization and the
# editor. See locales/README.md.

# The arrow at the head of a snippet and of the settings.
phone-back = Indietro
# The button at the head of a snippet that opens what more can be done with it.
phone-more = Altro
# The line over the snippets: what was written here has not reached the server, which cannot be reached now.
phone-waiting = Tenuto qui, e mandato quando il server sarà raggiungibile
# The line over the snippets: the synchronization says something is wrong; pressed, it opens the settings, which say what.
phone-problem = C'è un problema con la sincronizzazione
# In the row at the foot of the list, and in the row over the keyboard of a snippet: the camera, which makes an image snippet of each photograph taken.
phone-photograph = Scatta una foto
# The button of the row over the keyboard that opens the system's picker of pictures, and makes an image snippet of each picture chosen, beside the snippet. The name of the message stays from when it took files too.
phone-picture-or-file = Immagine
# Said under the heading that some files could not be taken in, of a file chosen that is larger than a snippet takes; $most is a number of megabytes.
phone-file-too-large = { $name } è più grande di { $most } MB
# Under the name of a stack in the list: how many snippets it holds, those in the stacks in it too.
phone-stack-count = { $count ->
    [one] { $count } ritaglio
    [many] { $count } ritagli
   *[other] { $count } ritagli
}
# Said in the place of a stack that holds nothing.
phone-stack-empty = Niente in questa pila
# In the menu of a snippet: opens the sheet of the stacks of its folder, to put it in one. The title of that sheet too.
phone-stack-put = Metti in una pila
# In the sheet of the stacks, where the snippet lies in one: takes it out, loose in its folder.
phone-stack-take-out = Togli dalla pila
# Said in the sheet of the stacks where its folder has none.
phone-stack-none = Nessuna pila in questa cartella
# Said under the heading that some files could not be taken in, of a file chosen that is no picture: a snippet is a text or a picture, and a phone has no Files to put it in. $name is the file's name.
phone-not-a-picture = { $name } non è un'immagine. Qui si possono aggiungere solo immagini.
# Said when pictures have been put beside a snippet, with Show to go to them; $count is how many.
phone-pictures-added = { $count ->
    [one] Immagine aggiunta
    [many] { $count } immagini aggiunte
   *[other] { $count } immagini aggiunte
}
# Over the lines that say where a snippet came from, one for each of its sources.
phone-from = Da
# Over the lines that say what else is known of a snippet.
phone-about = Informazioni
# Before the name of a source in the lines under From: what the source is.
phone-from-web = Pagina web
phone-from-reference = Riferimento
phone-from-file = File
phone-from-words = Parole
phone-from-element = Un progetto
# Before a value in the lines under About.
phone-about-collected = Raccolto
phone-about-way = Come
phone-about-program = Programma
phone-about-device = Dispositivo
phone-about-writer = Raccolto da
phone-about-app = App
phone-about-caption = Didascalia
# The value of How: the way a snippet came.
phone-way-written = Scritto
phone-way-pasted = Incollato
phone-way-file = Un file
phone-way-selection = Una selezione di una pagina
phone-way-area = Un'area di una pagina
phone-way-image = Un'immagine di una pagina
phone-way-page = Una pagina
phone-way-window = La finestra di un ritaglio
phone-way-shared = Condiviso da un'app
phone-way-camera = Fotografato
phone-way-read = Letto in un file
phone-way-import = Importato
# Over the choices in the filter that narrow the snippets to a kind: text or image.
phone-kind = Tipo
phone-kind-text = Testo
phone-kind-image = Immagine
# In the settings, under Snippets, the name of the choice of the folder that receives what comes from outside, as a snippet shared from another app does.
phone-receives = I ritagli dall'esterno arrivano in
# In the settings, under Snippets, the name of the field for what the names of snippets that are given none begin with.
phone-prefix = I nomi cominciano con
# Under that field, a name as one made now would be; $name is the name.
phone-prefix-example = Per esempio { $name }
# The row at the foot of the list of snippets, of the ways to catch something: its name, read out by a screen reader.
phone-ways = Nuovo ritaglio
# In that row: an empty text snippet to write in, with the keyboard up.
phone-write = Scrivi
# The camera screen: the round button that takes a photograph, read out by a screen reader.
phone-camera-shutter = Scatta una foto
# The camera screen: how many photographs have been taken since it was opened.
phone-camera-count = { $count ->
    [one] { $count } foto
    [many] { $count } foto
   *[other] { $count } foto
}
# The camera screen: the last photograph taken, shown small; pressed, it is shown whole, to be deleted. Read out by a screen reader.
phone-camera-last = L'ultima foto
# The camera screen, where the camera of the app cannot be used: the button that opens the phone's own camera app instead.
phone-camera-system = Apri la fotocamera
# Said where a photograph could not be taken on the camera screen; what went wrong follows.
phone-camera-not-taken = La foto non è stata scattata
# In the settings, the heading of what is done with photographs before they are kept: photographs taken in the app, chosen, or shared from another app.
phone-photographs = Foto
# The choice under it: photographs are kept as the camera made them.
phone-photographs-as-they-are = Come sono
# The choice under it: photographs are kept made smaller, as JPEG files of the size and quality set under it.
phone-photographs-smaller = Più piccole
# Under Smaller: the field for how many pixels the longest side of a photograph made smaller is.
phone-photographs-longest = Lato più lungo, in pixel
# Under Smaller: the field for the quality of the JPEG file, 1 to 100.
phone-photographs-quality = Qualità, da 1 a 100
# Under Smaller: that the photograph as it came is not kept beside the smaller one.
phone-photographs-not-kept = Si conserva solo la foto più piccola, non quella com'era arrivata.

## The app that collects (stage 6 of the plan of a general writing program).

# The title of the first place: what was collected on the phone.
phone-collected-title = Raccolti
phone-new-snippet = Nuovo ritaglio
# Pictures or other files chosen in the system's picker, collected as one thing.
phone-collect-files = Immagine o file
phone-file-not-collected = Il file non è stato raccolto
phone-text-not-sent = Il testo non è stato mandato
# Said under the buttons where the phone is in no home of synchronization.
phone-collected-no-home = Non viene mandato nulla finché il telefono non è collegato ai tuoi computer, nelle impostazioni.
phone-collected-kept = Ciò che raccogli va a Ritagli sui tuoi computer, e resta anche qui.
phone-collected-not-kept = Ciò che raccogli va a Ritagli sui tuoi computer, e lascia il telefono una volta mandato.
# The mark on something collected that has not yet gone to the server.
phone-collected-unsent = Non mandato
phone-collected-none = Ancora nulla di raccolto
phone-collected-delete = Elimina
phone-collected-delete-title = Eliminare dal telefono?
phone-collected-delete-sent = È stato mandato, e resta in Ritagli sui tuoi computer.
phone-collected-delete-unsent = Non è stato mandato, e non arriverà ai tuoi computer.
phone-collected-not-deleted = Non si è potuto eliminare
# The setting of whether what was collected stays on the phone once it is sent.
phone-keep = Tieni su questo telefono ciò che hai raccolto
phone-keep-on = Tieni sul telefono
phone-keep-off = Togli una volta mandato

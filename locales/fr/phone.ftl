# The page of the phone, in English: the few words that are its own. The
# rest are those of Snippets, the settings, the synchronization and the
# editor. See locales/README.md.

# The arrow at the head of a snippet and of the settings.
phone-back = Retour
# The button at the head of a snippet that opens what more can be done with it.
phone-more = Plus
# The line over the snippets: what was written here has not reached the server, which cannot be reached now.
phone-waiting = Gardé ici, et envoyé dès que le serveur sera joint
# The line over the snippets: the synchronization says something is wrong; pressed, it opens the settings, which say what.
phone-problem = La synchronisation a un problème
# In the row at the foot of the list, and in the row over the keyboard of a snippet: the camera, which makes an image snippet of each photograph taken.
phone-photograph = Photographier
# The button of the row over the keyboard that opens the system's picker of pictures, and makes an image snippet of each picture chosen, beside the snippet. The name of the message stays from when it took files too.
phone-picture-or-file = Image
# Said under the heading that some files could not be taken in, of a file chosen that is larger than a snippet takes; $most is a number of megabytes.
phone-file-too-large = { $name } fait plus de { $most } Mo
# Under the name of a stack in the list: how many snippets it holds, those in the stacks in it too.
phone-stack-count = { $count ->
    [one] { $count } extrait
    [many] { $count } extraits
   *[other] { $count } extraits
}
# Said in the place of a stack that holds nothing.
phone-stack-empty = Rien dans cette pile
# In the menu of a snippet: opens the sheet of the stacks of its folder, to put it in one. The title of that sheet too.
phone-stack-put = Mettre dans une pile
# In the sheet of the stacks, where the snippet lies in one: takes it out, loose in its folder.
phone-stack-take-out = Sortir de la pile
# Said in the sheet of the stacks where its folder has none.
phone-stack-none = Aucune pile dans ce dossier
# Said under the heading that some files could not be taken in, of a file chosen that is no picture: a snippet is a text or a picture, and a phone has no Files to put it in. $name is the file's name.
phone-not-a-picture = { $name } n’est pas une image. Seules des images peuvent être ajoutées ici.
# Said when pictures have been put beside a snippet, with Show to go to them; $count is how many.
phone-pictures-added = { $count ->
    [one] Image ajoutée
    [many] { $count } images ajoutées
   *[other] { $count } images ajoutées
}
# Over the lines that say where a snippet came from, one for each of its sources.
phone-from = Provenance
# Over the lines that say what else is known of a snippet.
phone-about = À propos
# Before the name of a source in the lines under From: what the source is.
phone-from-web = Page web
phone-from-reference = Référence
phone-from-file = Fichier
phone-from-words = Mots
phone-from-element = Un projet
# Before a value in the lines under About.
phone-about-collected = Recueilli
phone-about-way = Arrivé
phone-about-program = Programme
phone-about-device = Appareil
phone-about-writer = Recueilli par
phone-about-app = Application
phone-about-caption = Légende
# The value of How: the way a snippet came.
phone-way-written = Écrit
phone-way-pasted = Collé
phone-way-file = Un fichier
phone-way-selection = Une sélection d’une page
phone-way-area = Une partie d’une page
phone-way-image = Une image d’une page
phone-way-page = Une page
phone-way-window = La fenêtre d’un extrait
phone-way-shared = Partagé depuis une application
phone-way-camera = Photographié
phone-way-read = Lu dans un fichier
phone-way-import = Importé
# Over the choices in the filter that narrow the snippets to a kind: text or image.
phone-kind = Type
phone-kind-text = Texte
phone-kind-image = Image
# In the settings, under Snippets, the name of the choice of the folder that receives what comes from outside, as a snippet shared from another app does.
phone-receives = Les extraits venus de l’extérieur vont dans
# In the settings, under Snippets, the name of the field for what the names of snippets that are given none begin with.
phone-prefix = Les noms commencent par
# Under that field, a name as one made now would be; $name is the name.
phone-prefix-example = Par exemple { $name }
# The row at the foot of the list of snippets, of the ways to catch something: its name, read out by a screen reader.
phone-ways = Nouvel extrait
# In that row: an empty text snippet to write in, with the keyboard up.
phone-write = Écrire
# The camera screen: the round button that takes a photograph, read out by a screen reader.
phone-camera-shutter = Prendre une photographie
# The camera screen: how many photographs have been taken since it was opened.
phone-camera-count = { $count ->
    [one] { $count } photographie
    [many] { $count } photographies
   *[other] { $count } photographies
}
# The camera screen: the last photograph taken, shown small; pressed, it is shown whole, to be deleted. Read out by a screen reader.
phone-camera-last = La dernière photographie
# The camera screen, where the camera of the app cannot be used: the button that opens the phone's own camera app instead.
phone-camera-system = Ouvrir l’appareil photo
# Said where a photograph could not be taken on the camera screen; what went wrong follows.
phone-camera-not-taken = La photographie n’a pas été prise
# In the settings, the heading of what is done with photographs before they are kept: photographs taken in the app, chosen, or shared from another app.
phone-photographs = Photographies
# The choice under it: photographs are kept as the camera made them.
phone-photographs-as-they-are = Telles quelles
# The choice under it: photographs are kept made smaller, as JPEG files of the size and quality set under it.
phone-photographs-smaller = Réduites
# Under Smaller: the field for how many pixels the longest side of a photograph made smaller is.
phone-photographs-longest = Plus grand côté, en pixels
# Under Smaller: the field for the quality of the JPEG file, 1 to 100.
phone-photographs-quality = Qualité, de 1 à 100
# Under Smaller: that the photograph as it came is not kept beside the smaller one.
phone-photographs-not-kept = Seule la photographie réduite est gardée, pas celle d’origine.

## The app that collects (stage 6 of the plan of a general writing program).

# The title of the first place: what was collected on the phone.
phone-collected-title = Recueillis
phone-new-snippet = Nouvel extrait
# Pictures or other files chosen in the system's picker, collected as one thing.
phone-collect-files = Image ou fichier
phone-file-not-collected = Le fichier n’a pas été recueilli
phone-text-not-sent = Le texte n’a pas été envoyé
# Said under the buttons where the phone is in no home of synchronization.
phone-collected-no-home = Rien n’est envoyé tant que le téléphone n’a pas rejoint vos ordinateurs, dans les réglages.
phone-collected-kept = Ce que vous recueillez va dans les extraits de vos ordinateurs, et est aussi gardé ici.
phone-collected-not-kept = Ce que vous recueillez va dans les extraits de vos ordinateurs, et quitte le téléphone une fois envoyé.
# The mark on something collected that has not yet gone to the server.
phone-collected-unsent = Non envoyé
phone-collected-none = Rien de recueilli pour l’instant
phone-collected-delete = Supprimer
phone-collected-delete-title = Supprimer du téléphone ?
phone-collected-delete-sent = Il a été envoyé, et reste dans les extraits de vos ordinateurs.
phone-collected-delete-unsent = Il n’a pas été envoyé, et n’arrivera pas sur vos ordinateurs.
phone-collected-not-deleted = Il n’a pas pu être supprimé
# The setting of whether what was collected stays on the phone once it is sent.
phone-keep = Garder sur ce téléphone ce qui a été recueilli
phone-keep-on = Garder sur le téléphone
phone-keep-off = Retirer une fois envoyé

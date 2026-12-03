# The page of the phone, in English: the few words that are its own. The
# rest are those of Snippets, the settings, the synchronization and the
# editor. See locales/README.md.

# The arrow at the head of a snippet and of the settings.
phone-back = Zurück
# The button at the head of a snippet that opens what more can be done with it.
phone-more = Mehr
# The line over the snippets: what was written here has not reached the server, which cannot be reached now.
phone-waiting = Hier aufbewahrt und gesendet, sobald der Server erreicht wird
# The line over the snippets: the synchronization says something is wrong; pressed, it opens the settings, which say what.
phone-problem = Mit der Synchronisierung stimmt etwas nicht
# In the row at the foot of the list, and in the row over the keyboard of a snippet: the camera, which makes an image snippet of each photograph taken.
phone-photograph = Foto aufnehmen
# The button of the row over the keyboard that opens the system's picker of pictures, and makes an image snippet of each picture chosen, beside the snippet. The name of the message stays from when it took files too.
phone-picture-or-file = Bild
# Said under the heading that some files could not be taken in, of a file chosen that is larger than a snippet takes; $most is a number of megabytes.
phone-file-too-large = { $name } ist größer als { $most } MB
# Under the name of a stack in the list: how many snippets it holds, those in the stacks in it too.
phone-stack-count = { $count ->
    [one] { $count } Schnipsel
   *[other] { $count } Schnipsel
}
# Said in the place of a stack that holds nothing.
phone-stack-empty = Nichts in diesem Stapel
# In the menu of a snippet: opens the sheet of the stacks of its folder, to put it in one. The title of that sheet too.
phone-stack-put = In einen Stapel legen
# In the sheet of the stacks, where the snippet lies in one: takes it out, loose in its folder.
phone-stack-take-out = Aus dem Stapel nehmen
# Said in the sheet of the stacks where its folder has none.
phone-stack-none = Keine Stapel in diesem Ordner
# Said under the heading that some files could not be taken in, of a file chosen that is no picture: a snippet is a text or a picture, and a phone has no Files to put it in. $name is the file's name.
phone-not-a-picture = { $name } ist kein Bild. Hier können nur Bilder hinzugefügt werden.
# Said when pictures have been put beside a snippet, with Show to go to them; $count is how many.
phone-pictures-added = { $count ->
    [one] Bild hinzugefügt
   *[other] { $count } Bilder hinzugefügt
}
# Over the lines that say where a snippet came from, one for each of its sources.
phone-from = Herkunft
# Over the lines that say what else is known of a snippet.
phone-about = Angaben
# Before the name of a source in the lines under From: what the source is.
phone-from-web = Webseite
phone-from-reference = Quelle
phone-from-file = Datei
phone-from-words = Worte
phone-from-element = Ein Projekt
# Before a value in the lines under About.
phone-about-collected = Gesammelt
phone-about-way = Wie
phone-about-program = Programm
phone-about-device = Gerät
phone-about-writer = Gesammelt von
phone-about-app = App
phone-about-caption = Beschriftung
# The value of How: the way a snippet came.
phone-way-written = Geschrieben
phone-way-pasted = Eingefügt
phone-way-file = Eine Datei
phone-way-selection = Eine Auswahl aus einer Seite
phone-way-area = Ein Teil einer Seite
phone-way-image = Ein Bild aus einer Seite
phone-way-page = Eine Seite
phone-way-window = Das Fenster eines Schnipsels
phone-way-shared = Von einer App geteilt
phone-way-camera = Fotografiert
phone-way-read = In einer Datei gelesen
phone-way-import = Importiert
# Over the choices in the filter that narrow the snippets to a kind: text or image.
phone-kind = Art
phone-kind-text = Text
phone-kind-image = Bild
# In the settings, under Snippets, the name of the choice of the folder that receives what comes from outside, as a snippet shared from another app does.
phone-receives = Schnipsel von außen kommen in
# In the settings, under Snippets, the name of the field for what the names of snippets that are given none begin with.
phone-prefix = Namen beginnen mit
# Under that field, a name as one made now would be; $name is the name.
phone-prefix-example = Zum Beispiel { $name }
# The row at the foot of the list of snippets, of the ways to catch something: its name, read out by a screen reader.
phone-ways = Neuer Schnipsel
# In that row: an empty text snippet to write in, with the keyboard up.
phone-write = Schreiben
# The camera screen: the round button that takes a photograph, read out by a screen reader.
phone-camera-shutter = Foto aufnehmen
# The camera screen: how many photographs have been taken since it was opened.
phone-camera-count = { $count ->
    [one] { $count } Foto
   *[other] { $count } Fotos
}
# The camera screen: the last photograph taken, shown small; pressed, it is shown whole, to be deleted. Read out by a screen reader.
phone-camera-last = Das letzte Foto
# The camera screen, where the camera of the app cannot be used: the button that opens the phone's own camera app instead.
phone-camera-system = Die Kamera öffnen
# Said where a photograph could not be taken on the camera screen; what went wrong follows.
phone-camera-not-taken = Das Foto wurde nicht aufgenommen
# In the settings, the heading of what is done with photographs before they are kept: photographs taken in the app, chosen, or shared from another app.
phone-photographs = Fotos
# The choice under it: photographs are kept as the camera made them.
phone-photographs-as-they-are = Wie sie sind
# The choice under it: photographs are kept made smaller, as JPEG files of the size and quality set under it.
phone-photographs-smaller = Verkleinert
# Under Smaller: the field for how many pixels the longest side of a photograph made smaller is.
phone-photographs-longest = Längste Seite, in Pixeln
# Under Smaller: the field for the quality of the JPEG file, 1 to 100.
phone-photographs-quality = Qualität, 1 bis 100
# Under Smaller: that the photograph as it came is not kept beside the smaller one.
phone-photographs-not-kept = Nur das verkleinerte Foto wird aufbewahrt, nicht das Foto, wie es ankam.

## The app that collects (stage 6 of the plan of a general writing program).

# The title of the first place: what was collected on the phone.
phone-collected-title = Gesammelt
phone-new-snippet = Neuer Schnipsel
# Pictures or other files chosen in the system's picker, collected as one thing.
phone-collect-files = Bild oder Datei
phone-file-not-collected = Die Datei wurde nicht gesammelt
phone-text-not-sent = Der Text wurde nicht gesendet
# Said under the buttons where the phone is in no home of synchronization.
phone-collected-no-home = Nichts wird gesendet, bevor das Telefon in den Einstellungen Ihren Computern beitritt.
phone-collected-kept = Was Sie sammeln, geht zu den Schnipseln auf Ihren Computern und wird auch hier behalten.
phone-collected-not-kept = Was Sie sammeln, geht zu den Schnipseln auf Ihren Computern und verlässt das Telefon, sobald es gesendet ist.
# The mark on something collected that has not yet gone to the server.
phone-collected-unsent = Nicht gesendet
phone-collected-none = Noch nichts gesammelt
phone-collected-delete = Löschen
phone-collected-delete-title = Vom Telefon löschen?
phone-collected-delete-sent = Es wurde gesendet und bleibt in den Schnipseln auf Ihren Computern.
phone-collected-delete-unsent = Es wurde nicht gesendet und kommt nicht zu Ihren Computern.
phone-collected-not-deleted = Es konnte nicht gelöscht werden
# The setting of whether what was collected stays on the phone once it is sent.
phone-keep = Das Gesammelte auf diesem Telefon behalten
phone-keep-on = Auf dem Telefon behalten
phone-keep-off = Entfernen, sobald gesendet

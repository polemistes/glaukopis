# The page of the phone, in English: the few words that are its own. The
# rest are those of Snippets, the settings, the synchronization and the
# editor. See locales/README.md.

# The arrow at the head of a snippet and of the settings.
phone-back = Tillbaka
# The button at the head of a snippet that opens what more can be done with it.
phone-more = Mer
# The line over the snippets: what was written here has not reached the server, which cannot be reached now.
phone-waiting = Sparat här, och skickas när servern nås
# The line over the snippets: the synchronization says something is wrong; pressed, it opens the settings, which say what.
phone-problem = Något är fel med synkroniseringen
# In the row at the foot of the list, and in the row over the keyboard of a snippet: the camera, which makes an image snippet of each photograph taken.
phone-photograph = Ta foto
# The button of the row over the keyboard that opens the system's picker of pictures, and makes an image snippet of each picture chosen, beside the snippet. The name of the message stays from when it took files too.
phone-picture-or-file = Bild
# Said under the heading that some files could not be taken in, of a file chosen that is larger than a snippet takes; $most is a number of megabytes.
phone-file-too-large = { $name } är större än { $most } MB
# Under the name of a stack in the list: how many snippets it holds, those in the stacks in it too.
phone-stack-count = { $count ->
    [one] { $count } snutt
   *[other] { $count } snuttar
}
# Said in the place of a stack that holds nothing.
phone-stack-empty = Inget i den här bunten
# In the menu of a snippet: opens the sheet of the stacks of its folder, to put it in one. The title of that sheet too.
phone-stack-put = Lägg i en bunt
# In the sheet of the stacks, where the snippet lies in one: takes it out, loose in its folder.
phone-stack-take-out = Ta ut ur bunten
# Said in the sheet of the stacks where its folder has none.
phone-stack-none = Inga buntar i den här mappen
# Said under the heading that some files could not be taken in, of a file chosen that is no picture: a snippet is a text or a picture, and a phone has no Files to put it in. $name is the file's name.
phone-not-a-picture = { $name } är ingen bild. Bara bilder kan läggas till här.
# Said when pictures have been put beside a snippet, with Show to go to them; $count is how many.
phone-pictures-added = { $count ->
    [one] En bild lades till
   *[other] { $count } bilder lades till
}
# Over the lines that say where a snippet came from, one for each of its sources.
phone-from = Från
# Over the lines that say what else is known of a snippet.
phone-about = Om
# Before the name of a source in the lines under From: what the source is.
phone-from-web = Webbsida
phone-from-reference = Referens
phone-from-file = Fil
phone-from-words = Ord
phone-from-element = Ett projekt
# Before a value in the lines under About.
phone-about-collected = Samlad
phone-about-way = Hur
phone-about-program = Program
phone-about-device = Enhet
phone-about-writer = Skribent
phone-about-app = App
phone-about-caption = Bildtext
# The value of How: the way a snippet came.
phone-way-written = Skriven
phone-way-pasted = Inklistrad
phone-way-file = En fil
phone-way-selection = En markering på en sida
phone-way-area = Ett område på en sida
phone-way-image = En bild från en sida
phone-way-page = En sida
phone-way-window = Fönstret för en snutt
phone-way-shared = Delad från en app
phone-way-camera = Fotograferad
phone-way-read = Läst i en fil
phone-way-import = Importerad
# Over the choices in the filter that narrow the snippets to a kind: text or image.
phone-kind = Typ
phone-kind-text = Text
phone-kind-image = Bild
# In the settings, under Snippets, the name of the choice of the folder that receives what comes from outside, as a snippet shared from another app does.
phone-receives = Snuttar utifrån går till
# In the settings, under Snippets, the name of the field for what the names of snippets that are given none begin with.
phone-prefix = Namn börjar med
# Under that field, a name as one made now would be; $name is the name.
phone-prefix-example = Till exempel { $name }
# The row at the foot of the list of snippets, of the ways to catch something: its name, read out by a screen reader.
phone-ways = Ny snutt
# In that row: an empty text snippet to write in, with the keyboard up.
phone-write = Skriv
# The camera screen: the round button that takes a photograph, read out by a screen reader.
phone-camera-shutter = Ta ett foto
# The camera screen: how many photographs have been taken since it was opened.
phone-camera-count = { $count ->
    [one] { $count } foto
   *[other] { $count } foton
}
# The camera screen: the last photograph taken, shown small; pressed, it is shown whole, to be deleted. Read out by a screen reader.
phone-camera-last = Det senaste fotot
# The camera screen, where the camera of the app cannot be used: the button that opens the phone's own camera app instead.
phone-camera-system = Öppna kameran
# Said where a photograph could not be taken on the camera screen; what went wrong follows.
phone-camera-not-taken = Fotot togs inte
# In the settings, the heading of what is done with photographs before they are kept: photographs taken in the app, chosen, or shared from another app.
phone-photographs = Foton
# The choice under it: photographs are kept as the camera made them.
phone-photographs-as-they-are = Som de är
# The choice under it: photographs are kept made smaller, as JPEG files of the size and quality set under it.
phone-photographs-smaller = Mindre
# Under Smaller: the field for how many pixels the longest side of a photograph made smaller is.
phone-photographs-longest = Längsta sidan, i pixlar
# Under Smaller: the field for the quality of the JPEG file, 1 to 100.
phone-photographs-quality = Kvalitet, 1 till 100
# Under Smaller: that the photograph as it came is not kept beside the smaller one.
phone-photographs-not-kept = Bara det mindre fotot sparas, inte fotot så som det kom.

## The app that collects (stage 6 of the plan of a general writing program).

# The title of the first place: what was collected on the phone.
phone-collected-title = Insamlat
phone-new-snippet = Ny snutt
# Pictures or other files chosen in the system's picker, collected as one thing.
phone-collect-files = Bild eller fil
phone-file-not-collected = Filen samlades inte in
phone-text-not-sent = Texten skickades inte
# Said under the buttons where the phone is in no home of synchronization.
phone-collected-no-home = Inget skickas förrän telefonen går med bland dina datorer, i inställningarna.
phone-collected-kept = Det du samlar in går till Snuttar på dina datorer, och sparas här också.
phone-collected-not-kept = Det du samlar in går till Snuttar på dina datorer, och lämnar telefonen när det har skickats.
# The mark on something collected that has not yet gone to the server.
phone-collected-unsent = Inte skickat
phone-collected-none = Inget insamlat än
phone-collected-delete = Radera
phone-collected-delete-title = Radera från telefonen?
phone-collected-delete-sent = Det har skickats och finns kvar i Snuttar på dina datorer.
phone-collected-delete-unsent = Det har inte skickats och kommer inte att nå dina datorer.
phone-collected-not-deleted = Det kunde inte raderas
# The setting of whether what was collected stays on the phone once it is sent.
phone-keep = Behåll det som samlats in på den här telefonen
phone-keep-on = Behåll på telefonen
phone-keep-off = Ta bort när det har skickats

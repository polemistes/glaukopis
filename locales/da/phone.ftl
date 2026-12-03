# The page of the phone, in English: the few words that are its own. The
# rest are those of Snippets, the settings, the synchronization and the
# editor. See locales/README.md.

# The arrow at the head of a snippet and of the settings.
phone-back = Tilbage
# The button at the head of a snippet that opens what more can be done with it.
phone-more = Mere
# The line over the snippets: what was written here has not reached the server, which cannot be reached now.
phone-waiting = Gemt her, og sendes, når serveren kan nås
# The line over the snippets: the synchronization says something is wrong; pressed, it opens the settings, which say what.
phone-problem = Der er noget galt med synkroniseringen
# In the row at the foot of the list, and in the row over the keyboard of a snippet: the camera, which makes an image snippet of each photograph taken.
phone-photograph = Tag billede
# The button of the row over the keyboard that opens the system's picker of pictures, and makes an image snippet of each picture chosen, beside the snippet. The name of the message stays from when it took files too.
phone-picture-or-file = Billede
# Said under the heading that some files could not be taken in, of a file chosen that is larger than a snippet takes; $most is a number of megabytes.
phone-file-too-large = { $name } er større end { $most } MB
# Under the name of a stack in the list: how many snippets it holds, those in the stacks in it too.
phone-stack-count = { $count ->
    [one] { $count } udklip
   *[other] { $count } udklip
}
# Said in the place of a stack that holds nothing.
phone-stack-empty = Intet i denne bunke
# In the menu of a snippet: opens the sheet of the stacks of its folder, to put it in one. The title of that sheet too.
phone-stack-put = Læg i en bunke
# In the sheet of the stacks, where the snippet lies in one: takes it out, loose in its folder.
phone-stack-take-out = Tag ud af bunken
# Said in the sheet of the stacks where its folder has none.
phone-stack-none = Ingen bunker i denne mappe
# Said under the heading that some files could not be taken in, of a file chosen that is no picture: a snippet is a text or a picture, and a phone has no Files to put it in. $name is the file's name.
phone-not-a-picture = { $name } er ikke et billede. Kun billeder kan føjes til her.
# Said when pictures have been put beside a snippet, with Show to go to them; $count is how many.
phone-pictures-added = { $count ->
    [one] Billede tilføjet
   *[other] { $count } billeder tilføjet
}
# Over the lines that say where a snippet came from, one for each of its sources.
phone-from = Fra
# Over the lines that say what else is known of a snippet.
phone-about = Om
# Before the name of a source in the lines under From: what the source is.
phone-from-web = Webside
phone-from-reference = Reference
phone-from-file = Fil
phone-from-words = Ord
phone-from-element = Et projekt
# Before a value in the lines under About.
phone-about-collected = Indsamlet
phone-about-way = Hvordan
phone-about-program = Program
phone-about-device = Enhed
phone-about-writer = Skribent
phone-about-app = App
phone-about-caption = Billedtekst
# The value of How: the way a snippet came.
phone-way-written = Skrevet
phone-way-pasted = Indsat
phone-way-file = En fil
phone-way-selection = En markering på en side
phone-way-area = Et område af en side
phone-way-image = Et billede af en side
phone-way-page = En side
phone-way-window = Vinduet til et udklip
phone-way-shared = Delt fra en app
phone-way-camera = Fotograferet
phone-way-read = Læst i en fil
phone-way-import = Importeret
# Over the choices in the filter that narrow the snippets to a kind: text or image.
phone-kind = Type
phone-kind-text = Tekst
phone-kind-image = Billede
# In the settings, under Snippets, the name of the choice of the folder that receives what comes from outside, as a snippet shared from another app does.
phone-receives = Udklip udefra går til
# In the settings, under Snippets, the name of the field for what the names of snippets that are given none begin with.
phone-prefix = Navne begynder med
# Under that field, a name as one made now would be; $name is the name.
phone-prefix-example = For eksempel { $name }
# The row at the foot of the list of snippets, of the ways to catch something: its name, read out by a screen reader.
phone-ways = Nyt udklip
# In that row: an empty text snippet to write in, with the keyboard up.
phone-write = Skriv
# The camera screen: the round button that takes a photograph, read out by a screen reader.
phone-camera-shutter = Tag et billede
# The camera screen: how many photographs have been taken since it was opened.
phone-camera-count = { $count ->
    [one] { $count } billede
   *[other] { $count } billeder
}
# The camera screen: the last photograph taken, shown small; pressed, it is shown whole, to be deleted. Read out by a screen reader.
phone-camera-last = Det seneste billede
# The camera screen, where the camera of the app cannot be used: the button that opens the phone's own camera app instead.
phone-camera-system = Åbn kameraet
# Said where a photograph could not be taken on the camera screen; what went wrong follows.
phone-camera-not-taken = Billedet blev ikke taget
# In the settings, the heading of what is done with photographs before they are kept: photographs taken in the app, chosen, or shared from another app.
phone-photographs = Billeder
# The choice under it: photographs are kept as the camera made them.
phone-photographs-as-they-are = Som de er
# The choice under it: photographs are kept made smaller, as JPEG files of the size and quality set under it.
phone-photographs-smaller = Mindre
# Under Smaller: the field for how many pixels the longest side of a photograph made smaller is.
phone-photographs-longest = Længste side, i pixel
# Under Smaller: the field for the quality of the JPEG file, 1 to 100.
phone-photographs-quality = Kvalitet, 1 til 100
# Under Smaller: that the photograph as it came is not kept beside the smaller one.
phone-photographs-not-kept = Kun det mindre billede gemmes, ikke billedet, som det kom.

## The app that collects (stage 6 of the plan of a general writing program).

# The title of the first place: what was collected on the phone.
phone-collected-title = Indsamlet
phone-new-snippet = Nyt udklip
# Pictures or other files chosen in the system's picker, collected as one thing.
phone-collect-files = Billede eller fil
phone-file-not-collected = Filen blev ikke indsamlet
phone-text-not-sent = Teksten blev ikke sendt
# Said under the buttons where the phone is in no home of synchronization.
phone-collected-no-home = Intet sendes, før telefonen er koblet til dine computere, i indstillingerne.
phone-collected-kept = Det, du samler, går til Udklip på dine computere og bliver også her.
phone-collected-not-kept = Det, du samler, går til Udklip på dine computere og forsvinder fra telefonen, når det er sendt.
# The mark on something collected that has not yet gone to the server.
phone-collected-unsent = Ikke sendt
phone-collected-none = Intet indsamlet endnu
phone-collected-delete = Slet
phone-collected-delete-title = Slet fra telefonen?
phone-collected-delete-sent = Det er sendt og bliver i Udklip på dine computere.
phone-collected-delete-unsent = Det er ikke sendt og når ikke frem til dine computere.
phone-collected-not-deleted = Det kunne ikke slettes
# The setting of whether what was collected stays on the phone once it is sent.
phone-keep = Behold det indsamlede på denne telefon
phone-keep-on = Behold på telefonen
phone-keep-off = Fjern, når det er sendt

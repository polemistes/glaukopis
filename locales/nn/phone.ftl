# The page of the phone, in English: the few words that are its own. The
# rest are those of Snippets, the settings, the synchronization and the
# editor. See locales/README.md.

# The arrow at the head of a snippet and of the settings.
phone-back = Tilbake
# The button at the head of a snippet that opens what more can be done with it.
phone-more = Meir
# The line over the snippets: what was written here has not reached the server, which cannot be reached now.
phone-waiting = Teke vare på her, og sendt når tenaren kan nåast
# The line over the snippets: the synchronization says something is wrong; pressed, it opens the settings, which say what.
phone-problem = Noko er gale med synkroniseringa
# In the row at the foot of the list, and in the row over the keyboard of a snippet: the camera, which makes an image snippet of each photograph taken.
phone-photograph = Ta bilete
# The button of the row over the keyboard that opens the system's picker of pictures, and makes an image snippet of each picture chosen, beside the snippet. The name of the message stays from when it took files too.
phone-picture-or-file = Bilete
# Said under the heading that some files could not be taken in, of a file chosen that is larger than a snippet takes; $most is a number of megabytes.
phone-file-too-large = { $name } er større enn { $most } MB
# Under the name of a stack in the list: how many snippets it holds, those in the stacks in it too.
phone-stack-count = { $count ->
    [one] { $count } snutt
   *[other] { $count } snuttar
}
# Said in the place of a stack that holds nothing.
phone-stack-empty = Ingenting i denne bunken
# In the menu of a snippet: opens the sheet of the stacks of its folder, to put it in one. The title of that sheet too.
phone-stack-put = Legg i ein bunke
# In the sheet of the stacks, where the snippet lies in one: takes it out, loose in its folder.
phone-stack-take-out = Ta ut av bunken
# Said in the sheet of the stacks where its folder has none.
phone-stack-none = Ingen bunkar i denne mappa
# Said under the heading that some files could not be taken in, of a file chosen that is no picture: a snippet is a text or a picture, and a phone has no Files to put it in. $name is the file's name.
phone-not-a-picture = { $name } er ikkje eit bilete. Berre bilete kan leggjast til her.
# Said when pictures have been put beside a snippet, with Show to go to them; $count is how many.
phone-pictures-added = { $count ->
    [one] Biletet er lagt til
   *[other] { $count } bilete er lagde til
}
# Over the lines that say where a snippet came from, one for each of its sources.
phone-from = Frå
# Over the lines that say what else is known of a snippet.
phone-about = Om
# Before the name of a source in the lines under From: what the source is.
phone-from-web = Nettside
phone-from-reference = Referanse
phone-from-file = Fil
phone-from-words = Ord
phone-from-element = Eit prosjekt
# Before a value in the lines under About.
phone-about-collected = Samla
phone-about-way = Korleis
phone-about-program = Program
phone-about-device = Eining
phone-about-writer = Skribent
phone-about-app = App
phone-about-caption = Bilettekst
# The value of How: the way a snippet came.
phone-way-written = Skrive
phone-way-pasted = Lima inn
phone-way-file = Ei fil
phone-way-selection = Eit utval av ei side
phone-way-area = Eit område av ei side
phone-way-image = Eit bilete av ei side
phone-way-page = Ei side
phone-way-window = Vindauget til ein snutt
phone-way-shared = Delt frå ein app
phone-way-camera = Teke med kamera
phone-way-read = Lese i ei fil
phone-way-import = Importert
# Over the choices in the filter that narrow the snippets to a kind: text or image.
phone-kind = Type
phone-kind-text = Tekst
phone-kind-image = Bilete
# In the settings, under Snippets, the name of the choice of the folder that receives what comes from outside, as a snippet shared from another app does.
phone-receives = Snuttar utanfrå hamnar i
# In the settings, under Snippets, the name of the field for what the names of snippets that are given none begin with.
phone-prefix = Namn byrjar med
# Under that field, a name as one made now would be; $name is the name.
phone-prefix-example = Til dømes { $name }
# The row at the foot of the list of snippets, of the ways to catch something: its name, read out by a screen reader.
phone-ways = Ny snutt
# In that row: an empty text snippet to write in, with the keyboard up.
phone-write = Skriv
# The camera screen: the round button that takes a photograph, read out by a screen reader.
phone-camera-shutter = Ta eit bilete
# The camera screen: how many photographs have been taken since it was opened.
phone-camera-count = { $count ->
    [one] { $count } bilete
   *[other] { $count } bilete
}
# The camera screen: the last photograph taken, shown small; pressed, it is shown whole, to be deleted. Read out by a screen reader.
phone-camera-last = Det siste biletet
# The camera screen, where the camera of the app cannot be used: the button that opens the phone's own camera app instead.
phone-camera-system = Opne kameraet
# Said where a photograph could not be taken on the camera screen; what went wrong follows.
phone-camera-not-taken = Biletet vart ikkje teke
# In the settings, the heading of what is done with photographs before they are kept: photographs taken in the app, chosen, or shared from another app.
phone-photographs = Bilete
# The choice under it: photographs are kept as the camera made them.
phone-photographs-as-they-are = Slik dei er
# The choice under it: photographs are kept made smaller, as JPEG files of the size and quality set under it.
phone-photographs-smaller = Mindre
# Under Smaller: the field for how many pixels the longest side of a photograph made smaller is.
phone-photographs-longest = Lengste sida, i pikslar
# Under Smaller: the field for the quality of the JPEG file, 1 to 100.
phone-photographs-quality = Kvalitet, 1 til 100
# Under Smaller: that the photograph as it came is not kept beside the smaller one.
phone-photographs-not-kept = Berre det mindre biletet blir teke vare på, ikkje biletet slik det kom.

## The app that collects (stage 6 of the plan of a general writing program).

# The title of the first place: what was collected on the phone.
phone-collected-title = Samla
phone-new-snippet = Ny snutt
# Pictures or other files chosen in the system's picker, collected as one thing.
phone-collect-files = Bilete eller fil
phone-file-not-collected = Fila vart ikkje samla
phone-text-not-sent = Teksten vart ikkje sendt
# Said under the buttons where the phone is in no home of synchronization.
phone-collected-no-home = Ingenting blir sendt før telefonen er kopla til datamaskinene dine, i innstillingane.
phone-collected-kept = Det du samlar, går til Snuttar på datamaskinene dine, og blir verande her òg.
phone-collected-not-kept = Det du samlar, går til Snuttar på datamaskinene dine, og forsvinn frå telefonen når det er sendt.
# The mark on something collected that has not yet gone to the server.
phone-collected-unsent = Ikkje sendt
phone-collected-none = Ingenting samla enno
phone-collected-delete = Slett
phone-collected-delete-title = Slette frå telefonen?
phone-collected-delete-sent = Det er sendt, og blir verande i Snuttar på datamaskinene dine.
phone-collected-delete-unsent = Det er ikkje sendt, og kjem ikkje fram til datamaskinene dine.
phone-collected-not-deleted = Det kunne ikkje slettast
# The setting of whether what was collected stays on the phone once it is sent.
phone-keep = Ta vare på det som er samla, på denne telefonen
phone-keep-on = La liggje att på telefonen
phone-keep-off = Fjern når det er sendt

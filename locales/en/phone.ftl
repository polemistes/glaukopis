# The page of the phone, in English: the few words that are its own. The
# rest are those of Snippets, the settings, the synchronization and the
# editor. See locales/README.md.

# The arrow at the head of a snippet and of the settings.
phone-back = Back
# The button at the head of a snippet that opens what more can be done with it.
phone-more = More
# The line over the snippets: what was written here has not reached the server, which cannot be reached now.
phone-waiting = Kept here, and sent when the server is reached
# The line over the snippets: the synchronization says something is wrong; pressed, it opens the settings, which say what.
phone-problem = Something is wrong with the synchronization
# In the row at the foot of the list, and in the row over the keyboard of a snippet: the camera, which makes an image snippet of each photograph taken.
phone-photograph = Photograph
# The button of the row over the keyboard that opens the system's picker of pictures, and makes an image snippet of each picture chosen, beside the snippet. The name of the message stays from when it took files too.
phone-picture-or-file = Picture
# Said under the heading that some files could not be taken in, of a file chosen that is larger than a snippet takes; $most is a number of megabytes.
phone-file-too-large = { $name } is larger than { $most } MB
# Under the name of a stack in the list: how many snippets it holds, those in the stacks in it too.
phone-stack-count = { $count ->
    [one] { $count } snippet
   *[other] { $count } snippets
}
# Said in the place of a stack that holds nothing.
phone-stack-empty = Nothing in this stack
# In the menu of a snippet: opens the sheet of the stacks of its folder, to put it in one. The title of that sheet too.
phone-stack-put = Put in a stack
# In the sheet of the stacks, where the snippet lies in one: takes it out, loose in its folder.
phone-stack-take-out = Take out of the stack
# Said in the sheet of the stacks where its folder has none.
phone-stack-none = No stacks in this folder
# Said under the heading that some files could not be taken in, of a file chosen that is no picture: a snippet is a text or a picture, and a phone has no Files to put it in. $name is the file's name.
phone-not-a-picture = { $name } is not a picture. Only pictures can be added here.
# Said when pictures have been put beside a snippet, with Show to go to them; $count is how many.
phone-pictures-added = { $count ->
    [one] Picture added
   *[other] { $count } pictures added
}
# Over the lines that say where a snippet came from, one for each of its sources.
phone-from = From
# Over the lines that say what else is known of a snippet.
phone-about = About
# Before the name of a source in the lines under From: what the source is.
phone-from-web = Web page
phone-from-reference = Reference
phone-from-file = File
phone-from-words = Words
phone-from-element = A document
# Before a value in the lines under About.
phone-about-collected = Collected
phone-about-way = How
phone-about-program = Program
phone-about-device = Device
phone-about-writer = Writer
phone-about-app = App
phone-about-caption = Caption
# The value of How: the way a snippet came.
phone-way-written = Written
phone-way-pasted = Pasted
phone-way-file = A file
phone-way-selection = A selection of a page
phone-way-area = An area of a page
phone-way-image = An image of a page
phone-way-page = A page
phone-way-window = The window of a snippet
phone-way-shared = Shared from an app
phone-way-camera = Photographed
phone-way-read = Read in a file
phone-way-import = Imported
# Over the choices in the filter that narrow the snippets to a kind: text or image.
phone-kind = Type
phone-kind-text = Text
phone-kind-image = Image
# In the settings, under Snippets, the name of the choice of the folder that receives what comes from outside, as a snippet shared from another app does.
phone-receives = Snippets from outside go to
# In the settings, under Snippets, the name of the field for what the names of snippets that are given none begin with.
phone-prefix = Names begin with
# Under that field, a name as one made now would be; $name is the name.
phone-prefix-example = For example { $name }
# The row at the foot of the list of snippets, of the ways to catch something: its name, read out by a screen reader.
phone-ways = New snippet
# In that row: an empty text snippet to write in, with the keyboard up.
phone-write = Write
# The camera screen: the round button that takes a photograph, read out by a screen reader.
phone-camera-shutter = Take a photograph
# The camera screen: how many photographs have been taken since it was opened.
phone-camera-count = { $count ->
    [one] { $count } photograph
   *[other] { $count } photographs
}
# The camera screen: the last photograph taken, shown small; pressed, it is shown whole, to be deleted. Read out by a screen reader.
phone-camera-last = The last photograph
# The camera screen, where the camera of the app cannot be used: the button that opens the phone's own camera app instead.
phone-camera-system = Open the camera
# Said where a photograph could not be taken on the camera screen; what went wrong follows.
phone-camera-not-taken = The photograph was not taken
# In the settings, the heading of what is done with photographs before they are kept: photographs taken in the app, chosen, or shared from another app.
phone-photographs = Photographs
# The choice under it: photographs are kept as the camera made them.
phone-photographs-as-they-are = As they are
# The choice under it: photographs are kept made smaller, as JPEG files of the size and quality set under it.
phone-photographs-smaller = Smaller
# Under Smaller: the field for how many pixels the longest side of a photograph made smaller is.
phone-photographs-longest = Longest side, in pixels
# Under Smaller: the field for the quality of the JPEG file, 1 to 100.
phone-photographs-quality = Quality, 1 to 100
# Under Smaller: that the photograph as it came is not kept beside the smaller one.
phone-photographs-not-kept = Only the smaller photograph is kept, not the photograph as it came.

## The app that collects (stage 6 of the plan of a general writing program).

# The title of the first place: what was collected on the phone.
phone-collected-title = Collected
phone-new-snippet = New snippet
# Pictures or other files chosen in the system's picker, collected as one thing.
phone-collect-files = Picture or file
phone-file-not-collected = The file was not collected
phone-text-not-sent = The text was not sent
# Said under the buttons where the phone is in no home of synchronization.
phone-collected-no-home = Nothing is sent until the phone joins your computers, in the settings.
phone-collected-kept = What you collect goes to the Inbox on your computers, and is kept here too.
phone-collected-not-kept = What you collect goes to the Inbox on your computers, and leaves the phone once it is sent.
# The mark on something collected that has not yet gone to the server.
phone-collected-unsent = Not sent
phone-collected-none = Nothing collected yet
phone-collected-delete = Delete
phone-collected-delete-title = Delete from the phone?
phone-collected-delete-sent = It has been sent, and stays in the Inbox on your computers.
phone-collected-delete-unsent = It has not been sent, and will not reach your computers.
phone-collected-not-deleted = It could not be deleted
# The setting of whether what was collected stays on the phone once it is sent.
phone-keep = Keep what was collected on this phone
phone-keep-on = Keep on the phone
phone-keep-off = Remove once sent

# The synchronization between the writer's devices, computers and phones, in
# English: its section in the settings, and what is told when a document was
# written in on two devices apart. See locales/README.md.

sync-title = Synchronization
sync-about = Documents, the library and your settings will be synchronized between devices.
# Under the heading on a device that takes the Inbox only, a phone.
sync-about-inbox = The Inbox will be the same here as on your computers.

## Before it is on.

sync-server = Server
sync-computer-name = Name of this device
# The choice between the two ways of beginning, as a screen reader names it.
sync-how = How this device begins
sync-how-start = Start here
sync-how-join = Join with a code
sync-password = Password of the server
sync-code = Code
sync-start = Start synchronizing
sync-starting = Starting…
sync-join = Join
sync-joining = Joining…
sync-unreachable = The server could not be reached.

## While it is on.

sync-working = Synchronizing…
# $when is how long ago, as "just now", "3 minutes ago" or "12 March".
sync-last = Last synchronized { $when }
sync-never = Not synchronized yet
sync-offline = The server cannot be reached. What is written here is kept, and sent when it can be.
sync-refused = Synchronization has stopped on this device
# The line over the snippets of a phone whose app is older than the form of something that is synchronized: the synchronization has stopped on it until the app is updated. The words are the owner's, and the core says the same in the settings (core-sync-update-needed).
sync-outdated = Update is needed for synchronization.
sync-now = Synchronize now
sync-computers = Devices
sync-this-computer = { $name } (this device)
# $when is how long ago, as "just now", "3 minutes ago" or "12 March".
sync-seen = Last seen { $when }
sync-computers-unread = The server could not be asked which devices there are.
sync-add = Add a device…
# $join is the name of the choice the other device makes, shown in italics; $until is a time of day.
sync-code-hint = Enter the code on the other device, with { $join } under Synchronization in its settings. It can be used once, until { $until }.
sync-code-failed = No code could be made.
sync-rename-title = Rename the device
sync-remove-title = Remove “{ $name }”?
sync-remove-message = It is synchronized no more. What is on it stays there.
# $why is what went wrong, a sentence of its own.
sync-remove-failed = “{ $name }” could not be removed. { $why }
sync-stop = Stop synchronizing on this device
sync-stop-title = Stop synchronizing on this device?
sync-stop-message = What is on this device stays here as it is. What is written on your other devices no longer comes here, and what is written here no longer goes to them.
sync-stop-message-alone = What is on this device stays here as it is. It is the only device that is synchronized, so nothing is left on the server.
# Where the device that stops is the last, and takes the Inbox only, a phone: what the server keeps of the rest goes too.
sync-stop-message-alone-inbox = The Inbox stays here as it is. It is the only device that is synchronized, so nothing is left on the server. Your other documents and the rest of your library are not on this device: what the server keeps of them is deleted.
sync-stop-confirm = Stop synchronizing
sync-stop-failed = The synchronization could not be stopped

## What the server takes, as it says.
# A size the server takes, in megabytes (MB) and gigabytes (GB) of 1024 megabytes; $size is a number written in the way of the language.
sync-size-megabytes = { $size } MB
sync-size-gigabytes = { $size } GB
# Under the server's address. $file, $files and $document are sizes such as "50 MB": the most one file may hold, all files together, and one document's text and history.
sync-limits-devices = Between your devices: one file up to { $file }, all files up to { $files }, a document up to { $document }.
# Under the line above, of the same server, for documents shared with others through it.
sync-limits-shared = Shared documents: one file up to { $file }, all files of a document up to { $files }, its text and history up to { $document }.
# Under the address of another server that documents are shared through.
sync-limits-documents = One file up to { $file }, all files of a document up to { $files }, its text and history up to { $document }.
# A heading over the other servers that documents are shared through, each with what it takes.
sync-shared-servers = Servers of shared documents

## Written apart.

sync-apart = “{ $name }” was written in on two devices while they were apart.
sync-apart-show = Show the changes
sync-apart-no-history = Its history is not kept, so the changes cannot be shown. The document as it was before is among its earlier versions.
sync-apart-earlier = Earlier versions
# The moment the review of such a document goes from, as the review names it: Since “the devices met”.
sync-apart-moment = the devices met

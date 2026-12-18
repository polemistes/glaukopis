# What the core says of the store of pictures, in English.
# See locales/README.md.

core-pictures-not-a-picture = the file is not an image of a kind that can be used: PNG, JPEG, SVG, GIF, WebP, TIFF or BMP
core-pictures-unreadable = the image could not be read: { $error }
core-pictures-not-as-asked = what arrived is not the image that was asked for
core-pictures-too-large = the image is larger than { $most } MB, which is the most an image may be
core-pictures-not-whole = the image did not arrive whole
# Shown after "not found: ".
core-pictures-the-picture = the image
# What a picture that came without a name is called, before the ending of
# its file: "picture.png".
core-pictures-unnamed = image

# A simple image editor (docs/plans/a-simple-image-editor.md).
# Put before the ending of a copy's name: "plate (edited).jpg", "plate (edited 2).jpg".
core-pictures-edited = edited
# Likewise: "plate (smaller).jpg".
core-pictures-smaller = smaller
# Likewise, of a copy without what the image says of itself, where and when
# it was taken and with what: "plate (without details).jpg".
core-pictures-without-details = without metadata
core-pictures-not-editable = a drawing has no pixels to edit
core-pictures-nothing-changed = nothing was changed

# An image split in two (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 4).
# Put before the ending of a half's name: "plate (left).jpg", "plate (right).jpg".
core-pictures-left = left
core-pictures-right = right
core-pictures-split-too-narrow = the image is too narrow to be split

# Many images at once: their folds looked for, and the images split (stage 5 of the same plan).
core-pictures-batch-stopped = The work on the images was stopped.
core-pictures-batch-time = The work on the images took longer than it may, and was stopped. An image may be damaged, or made in a way that cannot be read.
core-pictures-batch-memory = The work on the images took more memory than it may, and was stopped. An image may be damaged, or made in a way that cannot be read.
core-pictures-batch-failed = The work on the images could not be done: { $message }
core-pictures-batch-not-started = The work on the images could not be done, since no process could be started to do it in: { $message }

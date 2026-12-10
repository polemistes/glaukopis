# The surfaces as things of their own: their rows in the list at the left,
# making, naming and deleting one, and what is said where one cannot be shown.
# What is seen and done on a surface is in surface.ftl.
# See locales/README.md.

# The row that holds the surfaces, first in the list at the left.
surfaces-title = Surfaces
surfaces-new = New surface
# The field in which a surface is named, in its row.
surfaces-name = Name of the surface
surfaces-list-unreadable = The surfaces could not be read
surfaces-make-failed = The surface could not be made
surfaces-rename-failed = The surface could not be renamed

## Deleting a surface, and bringing it back

surfaces-delete-message = The surface is moved to the trash of Glaukopis, from which it can be brought back. The documents its cards were copied from are not touched.
surfaces-delete-confirm = Delete surface
surfaces-delete-failed = The surface could not be deleted
# In the menu of the row Surfaces: opens the list of those deleted.
surfaces-deleted = { $count ->
    [one] { $count } deleted surface
   *[other] { $count } deleted surfaces
}
surfaces-trash-title = Deleted surfaces
surfaces-restored = “{ $name }” is back among the surfaces
surfaces-restore-failed = The surface could not be brought back
surfaces-not-in-trash = The surface is no longer in the trash.
surfaces-purge-message = What lies on the surface cannot be brought back after this.
surfaces-purge-failed = The surface could not be removed

## Showing a surface

surfaces-unreadable = The surface could not be opened
surfaces-later = This surface was written by a later version of Glaukopis. Update Glaukopis to open it.

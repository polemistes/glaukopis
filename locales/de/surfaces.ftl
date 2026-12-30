# The surfaces as things of their own: their rows in the list at the left,
# making, naming and deleting one, and what is said where one cannot be shown.
# What is seen and done on a surface is in surface.ftl.
# See locales/README.md.

# The row that holds the surfaces, first in the list at the left.
surfaces-title = Flächen
surfaces-new = Neue Fläche
# The field in which a surface is named, in its row.
surfaces-name = Name der Fläche
surfaces-list-unreadable = Die Flächen konnten nicht gelesen werden
surfaces-make-failed = Die Fläche konnte nicht angelegt werden
surfaces-rename-failed = Die Fläche konnte nicht umbenannt werden

## Deleting a surface, and bringing it back

surfaces-delete-message = Die Fläche wird in den Papierkorb von Glaukopis verschoben, aus dem sie zurückgeholt werden kann. Die Dokumente, aus denen ihre Karten kopiert wurden, werden nicht angerührt.
surfaces-delete-confirm = Fläche löschen
surfaces-delete-failed = Die Fläche konnte nicht gelöscht werden
# In the menu of the row Surfaces: opens the list of those deleted.
surfaces-deleted = { $count ->
    [one] { $count } gelöschte Fläche
   *[other] { $count } gelöschte Flächen
}
surfaces-trash-title = Gelöschte Flächen
surfaces-restored = „{ $name }“ ist wieder unter den Flächen
surfaces-restore-failed = Die Fläche konnte nicht zurückgeholt werden
surfaces-not-in-trash = Die Fläche ist nicht mehr im Papierkorb.
surfaces-purge-message = Was auf der Fläche liegt, kann danach nicht mehr zurückgeholt werden.
surfaces-purge-failed = Die Fläche konnte nicht entfernt werden

## Showing a surface

surfaces-unreadable = Die Fläche konnte nicht geöffnet werden
surfaces-later = Diese Fläche wurde von einer neueren Version von Glaukopis geschrieben. Bringen Sie Glaukopis auf den neuesten Stand, um sie zu öffnen.

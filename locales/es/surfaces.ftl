# The surfaces as things of their own: their rows in the list at the left,
# making, naming and deleting one, and what is said where one cannot be shown.
# What is seen and done on a surface is in surface.ftl.
# See locales/README.md.

# The row that holds the surfaces, first in the list at the left.
surfaces-title = Tableros
surfaces-new = Nuevo tablero
# The field in which a surface is named, in its row.
surfaces-name = Nombre del tablero
surfaces-list-unreadable = No se pudieron leer los tableros
surfaces-make-failed = No se pudo crear el tablero
surfaces-rename-failed = No se pudo renombrar el tablero

## Deleting a surface, and bringing it back

surfaces-delete-message = El tablero se mueve a la papelera de Glaukopis, de la que se puede recuperar. Los documentos de los que se copiaron sus tarjetas no se tocan.
surfaces-delete-confirm = Eliminar el tablero
surfaces-delete-failed = No se pudo eliminar el tablero
# In the menu of the row Surfaces: opens the list of those deleted.
surfaces-deleted = { $count ->
    [one] { $count } tablero eliminado
    [many] { $count } de tableros eliminados
   *[other] { $count } tableros eliminados
}
surfaces-trash-title = Tableros eliminados
surfaces-restored = «{ $name }» vuelve a estar entre los tableros
surfaces-restore-failed = No se pudo recuperar el tablero
surfaces-not-in-trash = El tablero ya no está en la papelera.
surfaces-purge-message = Después de esto, lo que hay en el tablero no se puede recuperar.
surfaces-purge-failed = No se pudo eliminar el tablero

## Showing a surface

surfaces-unreadable = No se pudo abrir el tablero
surfaces-later = Este tablero lo escribió una versión posterior de Glaukopis. Actualice Glaukopis para abrirlo.

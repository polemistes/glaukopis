# The surfaces as things of their own: their rows in the list at the left,
# making, naming and deleting one, and what is said where one cannot be shown.
# What is seen and done on a surface is in surface.ftl.
# See locales/README.md.

# The row that holds the surfaces, first in the list at the left.
surfaces-title = Tavoli
surfaces-new = Nuovo tavolo
# The field in which a surface is named, in its row.
surfaces-name = Nome del tavolo
surfaces-list-unreadable = I tavoli non si sono potuti leggere
surfaces-make-failed = Il tavolo non si è potuto creare
surfaces-rename-failed = Il tavolo non si è potuto rinominare

## Deleting a surface, and bringing it back

surfaces-delete-message = Il tavolo è spostato nel cestino di Glaukopis, da cui si può riportare indietro. I documenti da cui i suoi cartellini sono stati copiati non sono toccati.
surfaces-delete-confirm = Elimina il tavolo
surfaces-delete-failed = Il tavolo non si è potuto eliminare
# In the menu of the row Surfaces: opens the list of those deleted.
surfaces-deleted = { $count ->
    [one] { $count } tavolo eliminato
    [many] { $count } tavoli eliminati
   *[other] { $count } tavoli eliminati
}
surfaces-trash-title = Tavoli eliminati
surfaces-restored = «{ $name }» è di nuovo tra i tavoli
surfaces-restore-failed = Il tavolo non si è potuto riportare indietro
surfaces-not-in-trash = Il tavolo non è più nel cestino.
surfaces-purge-message = Ciò che sta sul tavolo non si potrà più riportare indietro.
surfaces-purge-failed = Il tavolo non si è potuto eliminare

## Showing a surface

surfaces-unreadable = Il tavolo non si è potuto aprire
surfaces-later = Questo tavolo è stato scritto da una versione più recente di Glaukopis. Aggiorna Glaukopis per aprirlo.

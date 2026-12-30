# The surfaces as things of their own: their rows in the list at the left,
# making, naming and deleting one, and what is said where one cannot be shown.
# What is seen and done on a surface is in surface.ftl.
# See locales/README.md.

# The row that holds the surfaces, first in the list at the left.
surfaces-title = Surfaces
surfaces-new = Nouvelle surface
# The field in which a surface is named, in its row.
surfaces-name = Nom de la surface
surfaces-list-unreadable = Les surfaces n’ont pas pu être lues
surfaces-make-failed = La surface n’a pas pu être créée
surfaces-rename-failed = La surface n’a pas pu être renommée

## Deleting a surface, and bringing it back

surfaces-delete-message = La surface est mise à la corbeille de Glaukopis, d’où elle peut être ramenée. Les documents dont ses fiches ont été copiées ne sont pas touchés.
surfaces-delete-confirm = Supprimer la surface
surfaces-delete-failed = La surface n’a pas pu être supprimée
# In the menu of the row Surfaces: opens the list of those deleted.
surfaces-deleted = { $count ->
    [one] { $count } surface supprimée
    [many] { $count } surfaces supprimées
   *[other] { $count } surfaces supprimées
}
surfaces-trash-title = Surfaces supprimées
surfaces-restored = « { $name } » est de nouveau parmi les surfaces
surfaces-restore-failed = La surface n’a pas pu être ramenée
surfaces-not-in-trash = La surface n’est plus dans la corbeille.
surfaces-purge-message = Ce qui se trouve sur la surface ne pourra plus être ramené ensuite.
surfaces-purge-failed = La surface n’a pas pu être retirée

## Showing a surface

surfaces-unreadable = La surface n’a pas pu être ouverte
surfaces-later = Cette surface a été écrite par une version plus récente de Glaukopis. Mettez Glaukopis à jour pour l’ouvrir.

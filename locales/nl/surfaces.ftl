# The surfaces as things of their own: their rows in the list at the left,
# making, naming and deleting one, and what is said where one cannot be shown.
# What is seen and done on a surface is in surface.ftl.
# See locales/README.md.

# The row that holds the surfaces, first in the list at the left.
surfaces-title = Werkvlakken
surfaces-new = Nieuw werkvlak
# The field in which a surface is named, in its row.
surfaces-name = Naam van het werkvlak
surfaces-list-unreadable = De werkvlakken konden niet worden gelezen
surfaces-make-failed = Het werkvlak kon niet worden gemaakt
surfaces-rename-failed = Het werkvlak kon niet worden hernoemd

## Deleting a surface, and bringing it back

surfaces-delete-message = Het werkvlak wordt naar de prullenbak van Glaukopis verplaatst, waaruit het kan worden teruggehaald. De documenten waarvan de kaarten zijn gekopieerd, blijven onaangeroerd.
surfaces-delete-confirm = Werkvlak wissen
surfaces-delete-failed = Het werkvlak kon niet worden gewist
# In the menu of the row Surfaces: opens the list of those deleted.
surfaces-deleted = { $count ->
    [one] { $count } gewist werkvlak
   *[other] { $count } gewiste werkvlakken
}
surfaces-trash-title = Gewiste werkvlakken
surfaces-restored = ‘{ $name }’ staat weer tussen de werkvlakken
surfaces-restore-failed = Het werkvlak kon niet worden teruggehaald
surfaces-not-in-trash = Het werkvlak is niet meer in de prullenbak.
surfaces-purge-message = Wat op het werkvlak ligt, kan hierna niet meer worden teruggehaald.
surfaces-purge-failed = Het werkvlak kon niet worden verwijderd

## Showing a surface

surfaces-unreadable = Het werkvlak kon niet worden geopend
surfaces-later = Dit werkvlak is geschreven met een latere versie van Glaukopis. Werk Glaukopis bij om het te openen.

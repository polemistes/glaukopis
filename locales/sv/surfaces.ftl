# The surfaces as things of their own: their rows in the list at the left,
# making, naming and deleting one, and what is said where one cannot be shown.
# What is seen and done on a surface is in surface.ftl.
# See locales/README.md.

# The row that holds the surfaces, first in the list at the left.
surfaces-title = Ytor
surfaces-new = Ny yta
# The field in which a surface is named, in its row.
surfaces-name = Ytans namn
surfaces-list-unreadable = Ytorna kunde inte läsas
surfaces-make-failed = Ytan kunde inte skapas
surfaces-rename-failed = Det gick inte att byta namn på ytan

## Deleting a surface, and bringing it back

surfaces-delete-message = Ytan flyttas till Glaukopis papperskorg, varifrån den kan återställas. Dokumenten som dess kort kopierades från rörs inte.
surfaces-delete-confirm = Radera ytan
surfaces-delete-failed = Ytan kunde inte raderas
# In the menu of the row Surfaces: opens the list of those deleted.
surfaces-deleted = { $count ->
    [one] { $count } raderad yta
   *[other] { $count } raderade ytor
}
surfaces-trash-title = Raderade ytor
surfaces-restored = ”{ $name }” är tillbaka bland ytorna
surfaces-restore-failed = Ytan kunde inte återställas
surfaces-not-in-trash = Ytan ligger inte längre i papperskorgen.
surfaces-purge-message = Det som ligger på ytan kan inte återställas efter detta.
surfaces-purge-failed = Ytan kunde inte tas bort

## Showing a surface

surfaces-unreadable = Ytan kunde inte öppnas
surfaces-later = Den här ytan skrevs av en senare version av Glaukopis. Uppdatera Glaukopis för att öppna den.

# The surfaces as things of their own: their rows in the list at the left,
# making, naming and deleting one, and what is said where one cannot be shown.
# What is seen and done on a surface is in surface.ftl.
# See locales/README.md.

# The row that holds the surfaces, first in the list at the left.
surfaces-title = Flader
surfaces-new = Ny flade
# The field in which a surface is named, in its row.
surfaces-name = Fladens navn
surfaces-list-unreadable = Fladerne kunne ikke læses
surfaces-make-failed = Fladen kunne ikke laves
surfaces-rename-failed = Fladen kunne ikke omdøbes

## Deleting a surface, and bringing it back

surfaces-delete-message = Fladen flyttes til papirkurven i Glaukopis, hvorfra den kan hentes tilbage. De dokumenter, dens kort er kopieret fra, røres ikke.
surfaces-delete-confirm = Slet fladen
surfaces-delete-failed = Fladen kunne ikke slettes
# In the menu of the row Surfaces: opens the list of those deleted.
surfaces-deleted = { $count ->
    [one] { $count } slettet flade
   *[other] { $count } slettede flader
}
surfaces-trash-title = Slettede flader
surfaces-restored = »{ $name }« er tilbage blandt fladerne
surfaces-restore-failed = Fladen kunne ikke hentes tilbage
surfaces-not-in-trash = Fladen er ikke længere i papirkurven.
surfaces-purge-message = Det, der ligger på fladen, kan ikke hentes tilbage efter dette.
surfaces-purge-failed = Fladen kunne ikke fjernes

## Showing a surface

surfaces-unreadable = Fladen kunne ikke åbnes
surfaces-later = Denne flade er skrevet af en nyere version af Glaukopis. Opdater Glaukopis for at åbne den.

# The surfaces as things of their own: their rows in the list at the left,
# making, naming and deleting one, and what is said where one cannot be shown.
# What is seen and done on a surface is in surface.ftl.
# See locales/README.md.

# The row that holds the surfaces, first in the list at the left.
surfaces-title = Flater
surfaces-new = Ny flate
# The field in which a surface is named, in its row.
surfaces-name = Namn på flata
surfaces-list-unreadable = Flatene kunne ikkje lesast
surfaces-make-failed = Flata kunne ikkje lagast
surfaces-rename-failed = Flata kunne ikkje få nytt namn

## Deleting a surface, and bringing it back

surfaces-delete-message = Flata blir flytta til papirkorga i Glaukopis, og kan hentast tilbake derifrå. Dokumenta korta er kopierte frå, blir ikkje rørte.
surfaces-delete-confirm = Slett flata
surfaces-delete-failed = Flata kunne ikkje slettast
# In the menu of the row Surfaces: opens the list of those deleted.
surfaces-deleted = { $count ->
    [one] { $count } sletta flate
   *[other] { $count } sletta flater
}
surfaces-trash-title = Sletta flater
surfaces-restored = «{ $name }» er tilbake blant flatene
surfaces-restore-failed = Flata kunne ikkje hentast tilbake
surfaces-not-in-trash = Flata ligg ikkje lenger i papirkorga.
surfaces-purge-message = Det som ligg på flata, kan ikkje hentast tilbake etter dette.
surfaces-purge-failed = Flata kunne ikkje fjernast

## Showing a surface

surfaces-unreadable = Flata kunne ikkje opnast
surfaces-later = Denne flata er skriven av ein nyare versjon av Glaukopis. Oppdater Glaukopis for å opne den.

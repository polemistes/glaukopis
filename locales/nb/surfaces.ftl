# The surfaces as things of their own: their rows in the list at the left,
# making, naming and deleting one, and what is said where one cannot be shown.
# What is seen and done on a surface is in surface.ftl.
# See locales/README.md.

# The row that holds the surfaces, first in the list at the left.
surfaces-title = Flater
surfaces-new = Ny flate
# The field in which a surface is named, in its row.
surfaces-name = Navn på flaten
surfaces-list-unreadable = Flatene kunne ikke leses
surfaces-make-failed = Flaten kunne ikke lages
surfaces-rename-failed = Flaten kunne ikke gis nytt navn

## Deleting a surface, and bringing it back

surfaces-delete-message = Flaten flyttes til papirkurven i Glaukopis, og kan hentes tilbake derfra. Dokumentene kortene er kopiert fra, blir ikke rørt.
surfaces-delete-confirm = Slett flaten
surfaces-delete-failed = Flaten kunne ikke slettes
# In the menu of the row Surfaces: opens the list of those deleted.
surfaces-deleted = { $count ->
    [one] { $count } slettet flate
   *[other] { $count } slettede flater
}
surfaces-trash-title = Slettede flater
surfaces-restored = «{ $name }» er tilbake blant flatene
surfaces-restore-failed = Flaten kunne ikke hentes tilbake
surfaces-not-in-trash = Flaten ligger ikke lenger i papirkurven.
surfaces-purge-message = Det som ligger på flaten, kan ikke hentes tilbake etter dette.
surfaces-purge-failed = Flaten kunne ikke fjernes

## Showing a surface

surfaces-unreadable = Flaten kunne ikke åpnes
surfaces-later = Denne flaten er skrevet av en nyere versjon av Glaukopis. Oppdater Glaukopis for å åpne den.

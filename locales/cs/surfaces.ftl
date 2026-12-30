# The surfaces as things of their own: their rows in the list at the left,
# making, naming and deleting one, and what is said where one cannot be shown.
# What is seen and done on a surface is in surface.ftl.
# See locales/README.md.

# The row that holds the surfaces, first in the list at the left.
surfaces-title = Nástěnky
surfaces-new = Nová nástěnka
# The field in which a surface is named, in its row.
surfaces-name = Název nástěnky
surfaces-list-unreadable = Nástěnky nelze přečíst
surfaces-make-failed = Nástěnku nelze vytvořit
surfaces-rename-failed = Nástěnku nelze přejmenovat

## Deleting a surface, and bringing it back

surfaces-delete-message = Nástěnka se přesune do koše Glaukopis, odkud ji lze vrátit. Dokumentů, z nichž byly její kartičky zkopírovány, se to nedotkne.
surfaces-delete-confirm = Smazat nástěnku
surfaces-delete-failed = Nástěnku nelze smazat
# In the menu of the row Surfaces: opens the list of those deleted.
surfaces-deleted = { $count ->
    [one] { $count } smazaná nástěnka
    [few] { $count } smazané nástěnky
   *[other] { $count } smazaných nástěnek
}
surfaces-trash-title = Smazané nástěnky
surfaces-restored = „{ $name }“ je zpět mezi nástěnkami
surfaces-restore-failed = Nástěnku nelze vrátit
surfaces-not-in-trash = Nástěnka už v koši není.
surfaces-purge-message = Co na nástěnce leží, už potom nebude možné vrátit.
surfaces-purge-failed = Nástěnku nelze odstranit

## Showing a surface

surfaces-unreadable = Nástěnku nelze otevřít
surfaces-later = Tato nástěnka byla zapsána novější verzí Glaukopis. Chcete-li ji otevřít, aktualizujte Glaukopis.

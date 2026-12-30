# The surfaces as things of their own: their rows in the list at the left,
# making, naming and deleting one, and what is said where one cannot be shown.
# What is seen and done on a surface is in surface.ftl.
# See locales/README.md.

# The row that holds the surfaces, first in the list at the left.
surfaces-title = Plansze
surfaces-new = Nowa plansza
# The field in which a surface is named, in its row.
surfaces-name = Nazwa planszy
surfaces-list-unreadable = Nie udało się odczytać plansz
surfaces-make-failed = Nie udało się utworzyć planszy
surfaces-rename-failed = Nie udało się zmienić nazwy planszy

## Deleting a surface, and bringing it back

surfaces-delete-message = Plansza trafia do kosza Glaukopis, skąd można ją przywrócić. Dokumenty, z których skopiowano jej fiszki, pozostają nietknięte.
surfaces-delete-confirm = Usuń planszę
surfaces-delete-failed = Nie udało się usunąć planszy
# In the menu of the row Surfaces: opens the list of those deleted.
surfaces-deleted = { $count ->
    [one] { $count } usunięta plansza
    [few] { $count } usunięte plansze
    [many] { $count } usuniętych plansz
   *[other] { $count } usuniętych plansz
}
surfaces-trash-title = Usunięte plansze
surfaces-restored = „{ $name }” jest z powrotem wśród plansz
surfaces-restore-failed = Nie udało się przywrócić planszy
surfaces-not-in-trash = Planszy nie ma już w koszu.
surfaces-purge-message = Tego, co leży na planszy, nie da się potem przywrócić.
surfaces-purge-failed = Nie udało się usunąć planszy

## Showing a surface

surfaces-unreadable = Nie udało się otworzyć planszy
surfaces-later = Tę planszę zapisała nowsza wersja Glaukopis. Zaktualizuj Glaukopis, aby ją otworzyć.

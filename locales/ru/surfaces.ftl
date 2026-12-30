# The surfaces as things of their own: their rows in the list at the left,
# making, naming and deleting one, and what is said where one cannot be shown.
# What is seen and done on a surface is in surface.ftl.
# See locales/README.md.

# The row that holds the surfaces, first in the list at the left.
surfaces-title = Доски
surfaces-new = Новая доска
# The field in which a surface is named, in its row.
surfaces-name = Название доски
surfaces-list-unreadable = Не удалось прочитать доски
surfaces-make-failed = Не удалось создать доску
surfaces-rename-failed = Не удалось переименовать доску

## Deleting a surface, and bringing it back

surfaces-delete-message = Доска перемещается в корзину Glaukopis, откуда её можно вернуть. Документы, из которых скопированы её карточки, не затрагиваются.
surfaces-delete-confirm = Удалить доску
surfaces-delete-failed = Не удалось удалить доску
# In the menu of the row Surfaces: opens the list of those deleted.
surfaces-deleted = { $count ->
    [one] { $count } удалённая доска
    [few] { $count } удалённые доски
    [many] { $count } удалённых досок
   *[other] { $count } удалённой доски
}
surfaces-trash-title = Удалённые доски
surfaces-restored = Доска «{ $name }» снова среди досок
surfaces-restore-failed = Не удалось вернуть доску
surfaces-not-in-trash = Этой доски больше нет в корзине.
surfaces-purge-message = После этого вернуть то, что лежит на доске, будет нельзя.
surfaces-purge-failed = Не удалось удалить доску

## Showing a surface

surfaces-unreadable = Не удалось открыть доску
surfaces-later = Эта доска записана более поздней версией Glaukopis. Обновите Glaukopis, чтобы открыть её.

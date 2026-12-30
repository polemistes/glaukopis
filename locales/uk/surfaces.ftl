# The surfaces as things of their own: their rows in the list at the left,
# making, naming and deleting one, and what is said where one cannot be shown.
# What is seen and done on a surface is in surface.ftl.
# See locales/README.md.

# The row that holds the surfaces, first in the list at the left.
surfaces-title = Дошки
surfaces-new = Нова дошка
# The field in which a surface is named, in its row.
surfaces-name = Назва дошки
surfaces-list-unreadable = Не вдалося прочитати дошки
surfaces-make-failed = Не вдалося створити дошку
surfaces-rename-failed = Не вдалося перейменувати дошку

## Deleting a surface, and bringing it back

surfaces-delete-message = Дошка переміщується до кошика Glaukopis, звідки її можна повернути. Документи, з яких скопійовано її картки, не зачіпаються.
surfaces-delete-confirm = Видалити дошку
surfaces-delete-failed = Не вдалося видалити дошку
# In the menu of the row Surfaces: opens the list of those deleted.
surfaces-deleted = { $count ->
    [one] { $count } видалена дошка
    [few] { $count } видалені дошки
    [many] { $count } видалених дощок
   *[other] { $count } видаленої дошки
}
surfaces-trash-title = Видалені дошки
surfaces-restored = «{ $name }» знову серед дощок
surfaces-restore-failed = Не вдалося повернути дошку
surfaces-not-in-trash = Дошки вже немає в кошику.
surfaces-purge-message = Після цього те, що лежить на дошці, повернути вже не можна.
surfaces-purge-failed = Не вдалося вилучити дошку

## Showing a surface

surfaces-unreadable = Не вдалося відкрити дошку
surfaces-later = Цю дошку записала новіша версія Glaukopis. Оновіть Glaukopis, щоб відкрити її.

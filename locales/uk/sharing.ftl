# Sharing a document through a server, and joining one that is shared.

## Before the document is shared

sharing-share-title = Поділитися цим документом
sharing-lead = Тоді інші зможуть працювати над документом разом із вами, водночас, через сервер. Він залишається й на вашому компʼютері, і над ним можна працювати без сервера.
sharing-server = Сервер
sharing-unreachable = Сервер недосяжний.
sharing-unencrypted = Те, що надсилається на цей сервер, у дорозі не шифрується. Користуйтеся ним у мережі, якій довіряєте.
sharing-password = Пароль сервера
sharing-password-hint = Його питають у тих, хто ділиться документами через цей сервер. Запрошеним він не потрібен.
sharing-your-name = Ваше імʼя
sharing-your-name-hint = Його бачать ті, з ким ви ділитеся документом.
sharing-share = Поділитися
sharing-sharing = Надання доступу…
sharing-share-failed = Не вдалося поділитися документом.

## While it is shared

sharing-shared-title = Спільний документ
# Under the title: the server the document is shared through.
sharing-through = Через { $server }
sharing-connected = Зʼєднано. Написане одразу бачать інші.
sharing-connecting = Зʼєднання…
sharing-offline = Сервер недосяжний. Те, що ви пишете, зберігається тут і надійде, коли буде змога.
sharing-too-large = Сервер не приймає останніх змін: із ними документ став би більшим, ніж він зберігає. Вони залишаються тут. Той, хто веде сервер, може дозволити більші документи.
# Said in the sharing window, and once in a dialog when it is found, where someone else has written in a shared document with a later version of Glaukopis than this one, in a form of the texts this one does not know. "Then" is when Glaukopis has been updated.
sharing-later = У цьому документі писала новіша версія Glaukopis. Оновіть Glaukopis, щоб працювати над ним разом з іншими. Те, що ви пишете, зберігається тут і надійде тоді.
# The title of the dialog that says sharing-later.
sharing-later-title = Писала новіша версія
# Whether the sources of the elements, what is known of them and what the pictures say of themselves go to the others (record 0148).
sharing-whence = Включати походження й метадані
sharing-whence-on-title = Включати походження й метадані?
sharing-whence-on = Інші побачать, звідки взявся кожен елемент і що про нього відомо.
sharing-whence-on-confirm = Включати
sharing-whence-off-title = Не включати походження й метадані?
sharing-whence-off = Їх буде вилучено з документа й збережено на цьому компʼютері. Те, що інші вже отримали, назад не забирається.
sharing-whence-off-confirm = Не включати

## Invitations

sharing-invite = Запросити
sharing-code-label = Код запрошення
sharing-copy = Копіювати запрошення
sharing-copied-button = Скопійовано
# "join" is the name of the button that joins a shared document, in italics;
# "expires" says for whom and how long the code is good: sharing-for-one and those below it.
sharing-invite-hint = Надішліть його тому, кого запрошуєте: він вибирає { $join } і вводить сервер та код. Чинність коду: { $expires }.
sharing-make-code = Створити код запрошення
sharing-make-another = Створити інший код
sharing-options = Параметри
sharing-fewer-options = Менше параметрів
sharing-for = Для
sharing-one-person = Однієї особи
sharing-several-people = Кількох осіб
sharing-good-for = Чинне
sharing-a-day = Добу
sharing-a-week = Тиждень
sharing-a-month = Місяць
sharing-until-withdrawn = Поки не відкликано
sharing-withdraw = Відкликати
# What is said of a code that was made before, in a list with a dot between:
# "made yesterday · for one person · 6 days left · used once". $when: as `ago` writes it.
sharing-made = створено { $when }
sharing-codes-once = Код показується один раз, коли його створено: сервер зберігає з нього лише те, що потрібно, щоб упізнати його. Щоб надіслати знову, створіть новий.
sharing-for-several = для кількох
sharing-for-one = для однієї особи
sharing-for-more = ще для { $count }
sharing-hours-left = залишилося { $count } год
sharing-days-left = { $count ->
    [one] залишився { $count } день
    [few] залишилося { $count } дні
    [many] залишилося { $count } днів
   *[other] залишилося { $count } дня
}
sharing-used = { $count ->
    [1] використано один раз
    [one] використано { $count } раз
    [few] використано { $count } рази
    [many] використано { $count } разів
   *[other] використано { $count } разу
}
# The invitation that is copied, to be sent to the one invited: three lines,
# of which this is the first. "join" is the name of the button that joins a shared document.
sharing-invitation = Приєднайтеся до документа «{ $project }» у Glaukopis: виберіть «{ $join }» і введіть
sharing-invitation-server = Сервер: { $server }
sharing-invitation-code = Код: { $code }
sharing-copied = Запрошення скопійовано
sharing-copied-detail = Вставте його в повідомлення тому, кого запрошуєте.
sharing-invite-failed = Не вдалося створити запрошення
sharing-copy-failed = Не вдалося скопіювати запрошення
sharing-withdraw-failed = Не вдалося відкликати запрошення

## Who has the document

sharing-who = Учасники спільної роботи
sharing-list-unreachable = Список зберігається на сервері, а він недосяжний.
# The owner, when it is not you; only the first letter is shown, in a circle.
sharing-owner = Власник
sharing-the-owner = Власник
sharing-you = { $name } (ви)
sharing-here = Зараз тут
sharing-not-here = Зараз не тут
# "ago" is how long ago it was: "3 hours ago", "yesterday".
sharing-last-here = Востаннє тут { $ago }
sharing-remove-member = Вилучити: { $name }
sharing-none-joined = Ще ніхто не приєднався.
sharing-remove-title = { $name }: вилучити?
sharing-remove-message = { $name } зберігає документ таким, як є тепер, і більше не отримує того, що буде написано після цього.
sharing-remove-failed = Не вдалося вилучити: { $name }
# What the others see you called, when you have not given a name.
sharing-name-owner = Власник
sharing-name-member = Співавтор
# The others who have the document open, shown by their initials.
sharing-present = Зараз тут: { $names }
sharing-is-here = { $name } тут

## Ending the sharing

sharing-stop = Припинити спільний доступ
sharing-stop-title = Припинити спільний доступ до цього документа?
sharing-stop-message = Документ буде забрано із сервера. Ви й усі, з ким ви ним ділилися, збережете його таким, як є тепер, кожен окремо.
sharing-stopped = Документ більше не спільний
sharing-leave = Вийти
sharing-leave-project = Вийти з документа
sharing-leave-title = Вийти із цього документа?
sharing-leave-message = Документ залишається у вас таким, як є тепер. Ви більше не отримуватимете написаного іншими, а вони — написаного вами.
sharing-left = Ви вийшли з документа
sharing-untold-title = Не вдалося сповістити сервер
# "error" is what went wrong, as it was told.
sharing-untold-message = Спільний доступ усе ж можна припинити на цьому компʼютері; документ тоді залишиться на сервері, доки його не вдасться сповістити. { $error }
sharing-end-here = Припинити тут
sharing-keep = Залишити спільним
sharing-end-failed = Не вдалося припинити спільний доступ

## Joining a shared document

sharing-join-title = Приєднатися до спільного документа
sharing-join-about = Із сервером і кодом, які вам надіслали
sharing-code = Код
sharing-your-name-join-hint = Його бачать інші в документі.
sharing-join = Приєднатися
sharing-joining = Приєднання…
sharing-failed = Це не вдалося.

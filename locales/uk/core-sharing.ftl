# What the core says of sharing documents through a server, in English.
# See locales/README.md.

## The address of a server, as it was typed.

core-sharing-enter-address = Введіть адресу сервера.
core-sharing-no-spaces = В адресі сервера не буває пробілів.
# The scheme is what was typed before "://".
core-sharing-scheme = До сервера звертаються через http або https, а не через «{ $scheme }».
core-sharing-not-an-address = Це не схоже на адресу сервера.
core-sharing-no-server = За адресою { $host } немає сервера Glaukopis. Звірте адресу з тим, хто вам її дав.
core-sharing-no-answer-behind = { $host } на місці, але сервер за ним не відповідає
core-sharing-newer = Сервер новіший за цю версію Glaukopis; щоб користуватися ним, її слід оновити.

## What the server refuses, by its kind.

core-sharing-no-room = Документа на сервері вже немає.
core-sharing-not-admitted = Сервер більше не допускає цієї копії документа.
core-sharing-not-owner = Це може зробити лише власник.
core-sharing-bad-code = Код нечинний. Можливо, його введено з помилкою, уже використано, відкликано або його строк минув.
core-sharing-exists = Документ уже є на сервері.
core-sharing-full = Сервер зберігає вже стільки документів, скільки йому задано.
core-sharing-password-asked = Цей сервер вимагає пароля від тих, хто ділиться документами через нього.
core-sharing-password-wrong = Це не той пароль, якого вимагає сервер.
core-sharing-too-many = Звідси зроблено забагато спроб. Спробуйте ще раз за десять хвилин.
core-sharing-no-file = Сервер не має цього зображення.
core-sharing-server-error = { $host } відповів помилкою.

## What the server says in its own words, which are English, where the
## application knows them.

core-sharing-no-name = Документ не має назви.
core-sharing-bad-id = Ідентифікатор документа не такий, який може використати сервер.
core-sharing-many-invitations = Відкритих запрошень уже пʼятдесят; відкличте деякі.
core-sharing-no-collaborator = Такого співавтора немає.
core-sharing-not-whole = Файл надійшов не повністю.
core-sharing-bad-file-name = Файл називається за SHA-256 свого вмісту: 64 знаки, кожен від 0 до 9 або від a до f.
core-sharing-not-as-named = Надіслане — не те, що каже його назва: його SHA-256 інший.
# The most is in the server's words: "25 MB".
core-sharing-file-too-large = Файл більший, ніж приймає цей сервер: один файл може мати щонайбільше { $most }.
core-sharing-project-full = Для файлу немає місця: на цьому сервері всі файли одного документа разом можуть мати щонайбільше { $most }.

## What the server refuses of the synchronization of a writer's own
## devices, which it keeps together as what it calls a home.

core-sharing-no-home = Сервер більше не зберігає того, що синхронізують ці пристрої.
# The texts of a document, the snippets or the library use something this version does not know.
core-sharing-later = Щось на іншому пристрої записала новіша версія Glaukopis. Оновіть цю, щоб це синхронізувати.
core-sharing-home-not-admitted = Сервер більше не допускає цього пристрою: можливо, його вилучено з тих, що синхронізуються.
core-sharing-home-full = Сервер синхронізує пристрої вже стількох авторів, скільки йому задано.
core-sharing-many-computers = Синхронізується вже шістнадцять пристроїв, а більше не можна; спершу вилучіть один.
core-sharing-many-codes = Відкритих кодів уже пʼять; відкличте один.
core-sharing-no-computer = Такого пристрою серед тих, що синхронізуються, немає.
core-sharing-no-computer-name = Пристрій не має назви.
core-sharing-bad-kind = Вид документа — це від однієї до шістнадцяти малих літер.
core-sharing-bad-document = Ідентифікатор документа не такий, який може використати сервер.
core-sharing-many-documents = Сервер зберігає для цих пристроїв уже стільки документів, скільки може.
core-sharing-not-an-exchange = Сервер не зміг прочитати надісланого.
core-sharing-unreadable-change = Одну з надісланих змін не вдалося прочитати.
core-sharing-document-too-large = Документ, джерела або файли були б більшими, ніж зберігає цей сервер.
# The most is in the server's words: "10 GB".
core-sharing-home-files-full = Для файлу немає місця: на цьому сервері всі синхронізовані файли разом можуть мати щонайбільше { $most }.

## The pictures of the figures, which are sent and fetched one by one.

core-sharing-picture-too-large = { $host } не приймає такого великого зображення.
core-sharing-picture-larger = Одне із зображень більше, ніж приймає { $host } (щонайбільше { $most } МБ), і до інших воно не дійде.
core-sharing-picture-not-sent = Не вдалося надіслати зображення: { $error }.
core-sharing-picture-says = Зображення з метаданими не надіслано: { $name }.
core-sharing-picture-not-fetched = Не вдалося отримати зображення: { $error }.
# The server gave a picture whose content is not what its name says: damaged on the way or where the server keeps it.
core-sharing-picture-not-as-listed = Файл, який дав { $host }, — не той, що був у його списку: його пошкоджено в дорозі або там, де він зберігається.
# The fonts that a document has with it. $name: the name of the file.
core-sharing-font-larger = Шрифт { $name } більший, ніж приймає { $host } (щонайбільше { $most } МБ), і до інших він не дійде.
core-sharing-font-not-sent = Не вдалося надіслати шрифт { $name }: { $error }.
core-sharing-font-not-fetched = Не вдалося отримати шрифт { $name }: { $error }.

## Publishing and joining.

core-sharing-shared-already = Документ уже спільний.
core-sharing-own-code = Це код для документа «{ $name }», яким діляться із цього компʼютера: він у вас уже є.

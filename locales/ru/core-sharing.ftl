# What the core says of sharing documents through a server, in English.
# See locales/README.md.

## The address of a server, as it was typed.

core-sharing-enter-address = Введите адрес сервера.
core-sharing-no-spaces = В адресе сервера не бывает пробелов.
# The scheme is what was typed before "://".
core-sharing-scheme = К серверу обращаются по http или https, а не по «{ $scheme }».
core-sharing-not-an-address = Это не похоже на адрес сервера.
core-sharing-no-server = По адресу { $host } нет сервера Glaukopis. Сверьте адрес с тем, кто вам его дал.
core-sharing-no-answer-behind = { $host } есть, но сервер за ним не отвечает
core-sharing-newer = Сервер новее этой версии Glaukopis; чтобы работать с ним, её нужно обновить.

## What the server refuses, by its kind.

core-sharing-no-room = Документа больше нет на сервере.
core-sharing-not-admitted = Сервер больше не принимает эту копию документа.
core-sharing-not-owner = Это может сделать только владелец.
core-sharing-bad-code = Код недействителен. Возможно, в нём опечатка, он уже использован, отозван или его срок истёк.
core-sharing-exists = Документ уже есть на сервере.
core-sharing-full = На сервере столько документов, сколько ему разрешено хранить.
core-sharing-password-asked = Этот сервер просит пароль у тех, кто делится через него документами.
core-sharing-password-wrong = Пароль не тот, которого просит сервер.
core-sharing-too-many = Отсюда было слишком много попыток. Попробуйте снова через десять минут.
core-sharing-no-file = На сервере нет этого изображения.
core-sharing-server-error = { $host } ответил ошибкой.

## What the server says in its own words, which are English, where the
## application knows them.

core-sharing-no-name = У документа нет названия.
core-sharing-bad-id = Идентификатор документа не из тех, какие может использовать сервер.
core-sharing-many-invitations = Открытых приглашений уже пятьдесят; отзовите часть.
core-sharing-no-collaborator = Такого участника нет.
core-sharing-not-whole = Файл пришёл не целиком.
core-sharing-bad-file-name = Имя файла — SHA-256 его содержимого: 64 знака, каждый от 0 до 9 или от a до f.
core-sharing-not-as-named = Отправлено не то, о чём говорит имя: SHA-256 другой.
# The most is in the server's words: "25 MB".
core-sharing-file-too-large = Файл больше, чем принимает этот сервер: один файл может быть не больше { $most }.
core-sharing-project-full = Для файла нет места: файлы одного документа на этом сервере могут занимать вместе не больше { $most }.

## What the server refuses of the synchronization of a writer's own
## devices, which it keeps together as what it calls a home.

core-sharing-no-home = Сервер больше не хранит то, что синхронизируют эти устройства.
# The texts of a document, the snippets or the library use something this version does not know.
core-sharing-later = На другом устройстве что-то записано более поздней версией Glaukopis. Чтобы это синхронизировать, обновите Glaukopis на этом устройстве.
core-sharing-home-not-admitted = Сервер больше не пускает это устройство: возможно, его убрали из синхронизируемых.
core-sharing-home-full = Сервер синхронизирует устройства стольких людей, скольких ему разрешено.
core-sharing-many-computers = Синхронизируется уже шестнадцать устройств, а больше нельзя; сначала уберите одно.
core-sharing-many-codes = Уже есть пять открытых кодов; отзовите один.
core-sharing-no-computer = Такого устройства среди синхронизируемых нет.
core-sharing-no-computer-name = У устройства нет названия.
core-sharing-bad-kind = Вид документа — это от одной до шестнадцати строчных букв.
core-sharing-bad-document = Идентификатор документа не из тех, какие может использовать сервер.
core-sharing-many-documents = Сервер хранит для этих устройств столько документов, сколько ему разрешено.
core-sharing-not-an-exchange = Сервер не смог прочитать отправленное.
core-sharing-unreadable-change = Не удалось прочитать одно из отправленных изменений.
core-sharing-document-too-large = Документ, источники или файлы стали бы больше, чем хранит этот сервер.
# The most is in the server's words: "10 GB".
core-sharing-home-files-full = Для файла нет места: синхронизируемые файлы на этом сервере могут занимать вместе не больше { $most }.

## The pictures of the figures, which are sent and fetched one by one.

core-sharing-picture-too-large = { $host } не принимает таких больших изображений.
core-sharing-picture-larger = Изображение больше, чем принимает { $host } (не больше { $most } МБ), и до остальных не доходит.
core-sharing-picture-not-sent = Не удалось отправить изображение: { $error }.
core-sharing-picture-says = Изображение с метаданными не отправлено: { $name }.
core-sharing-picture-not-fetched = Не удалось получить изображение: { $error }.
# The server gave a picture whose content is not what its name says: damaged on the way or where the server keeps it.
core-sharing-picture-not-as-listed = { $host } дал не тот файл, который у него указан: он повреждён по пути или там, где хранится.
# The fonts that a document has with it. $name: the name of the file.
core-sharing-font-larger = Шрифт { $name } больше, чем принимает { $host } (не больше { $most } МБ), и до остальных не доходит.
core-sharing-font-not-sent = Не удалось отправить шрифт { $name }: { $error }.
core-sharing-font-not-fetched = Не удалось получить шрифт { $name }: { $error }.

## Publishing and joining.

core-sharing-shared-already = Документ уже открыт другим.
core-sharing-own-code = Код — для документа «{ $name }», который открыт с этого компьютера: он у вас уже есть.

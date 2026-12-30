# What the core says of text read from PDFs and pictures, in English.
# See locales/README.md.

## What a file is.

ocr-kind-pdf = PDF
ocr-numbers-of-lines = Рядки
ocr-numbers-of-pages = Сторінки
ocr-no-headings = Жодного заголовка не знайдено: елементами є сторінки.
ocr-kind-picture = Зображення

## When text cannot be read.

ocr-stopped = Читання зупинено.
ocr-no-language = Tesseract не має даних для мови «{ $language }».
ocr-no-languages = Tesseract не має даних для жодної мови. Імпортуйте мову на сторінці «Налаштування» › «Програми» або встановіть її менеджером пакунків вашої системи, наприклад tesseract-data-ukr на Arch.
ocr-not-pdf = «{ $file }» — не PDF.
ocr-no-pages = «{ $file }» не має сторінок.
ocr-locked = «{ $file }» захищено паролем, і його сторінки не можна відобразити.
ocr-unreadable = «{ $file }» не вдалося прочитати як PDF. Можливо, він пошкоджений.
ocr-page-not-drawn = Сторінку { $page } не вдалося відобразити.
ocr-no-such-page = Сторінки { $page } у PDF немає: усього сторінок { $pages }.
ocr-reading-gone = Прочитане вже не зберігається: прочитайте файл знову.
ocr-picture-unreadable = Не вдалося прочитати зображення: { $message }
ocr-not-made = Tesseract не створив { $path }.
ocr-not-made-said = Tesseract не створив { $path }. Він сказав: { $message }
ocr-drawing = У векторному малюнку (SVG) немає зображення, з якого можна читати текст.
ocr-child-time = Читання «{ $file }» тривало довше, ніж дозволено, і його зупинено. Файл може бути пошкоджений або зроблений так, що його не прочитати.
ocr-child-memory = Читання «{ $file }» зайняло більше памʼяті, ніж дозволено, і його зупинено. Файл може бути пошкоджений або зроблений так, що його не прочитати.
ocr-child-failed = Не вдалося прочитати «{ $file }»: { $message }
ocr-child-not-started = «{ $file }» не вдалося прочитати, бо не вдалося запустити процес, у якому його читати: { $message }

## Making a PDF searchable.

ocr-searchable-locked = PDF захищено паролем, і його не можна зробити придатним для пошуку. Його текст усе ж можна внести в документ як елементи.
ocr-searchable-unreadable = PDF не вдалося зробити придатним для пошуку: { $message }
ocr-not-whole = створене не прочиталося назад цілим, і його не збережено.

## What the one who reads a PDF should know, before the elements are made.

ocr-remark-failed = Сторінку { $page } не вдалося прочитати: { $message }
ocr-remark-more-failed = { $count ->
    [one] Ще { $count } сторінку не вдалося прочитати.
    [few] Ще { $count } сторінки не вдалося прочитати.
    [many] Ще { $count } сторінок не вдалося прочитати.
   *[other] Ще { $count } сторінки не вдалося прочитати.
}
ocr-remark-empty = Тексту не знайдено.
ocr-remark-poorly = { $count ->
    [one] { $count } сторінку прочитано погано: { $pages }. Можливо, краще прочитає інша мова, модель фрактури для готичного письма або інша верстка; спробуйте, перш ніж читати її знову.
    [few] { $count } сторінки прочитано погано: { $pages }. Можливо, краще прочитає інша мова, модель фрактури для готичного письма або інша верстка; спробуйте одну сторінку, перш ніж читати всі знову.
    [many] { $count } сторінок прочитано погано: { $pages }. Можливо, краще прочитає інша мова, модель фрактури для готичного письма або інша верстка; спробуйте одну сторінку, перш ніж читати всі знову.
   *[other] { $count } сторінки прочитано погано: { $pages }. Можливо, краще прочитає інша мова, модель фрактури для готичного письма або інша верстка; спробуйте одну сторінку, перш ніж читати всі знову.
}

## What a reading of a PDF came to (ADR 0044).

ocr-remark-counts = { $read ->
    [0] Tesseract не прочитав жодної сторінки
    [one] Tesseract прочитав { $read } сторінку
    [few] Tesseract прочитав { $read } сторінки
    [many] Tesseract прочитав { $read } сторінок
   *[other] Tesseract прочитав { $read } сторінки
}, { $taken ->
    [0] з власного тексту PDF не взято жодної
    [one] з власного тексту PDF узято { $taken }
    [few] з власного тексту PDF узято { $taken }
    [many] з власного тексту PDF узято { $taken }
   *[other] з власного тексту PDF узято { $taken }
}, { $failed ->
    [0] непрочитаних немає.
    [one] не вдалося прочитати { $failed }.
    [few] не вдалося прочитати { $failed }.
    [many] не вдалося прочитати { $failed }.
   *[other] не вдалося прочитати { $failed }.
}
# Stands in the element in the place of a page that could not be read.
ocr-page-failed-line = [Цю сторінку не вдалося прочитати: { $message }]
ocr-why-no-tesseract = Tesseract, який читає текст у зображеннях, не встановлено.

## The settings in plain words, stage 1: the Fraktur models named by the languages they were trained on.

# Under pages read poorly, where the language read was once set in Gothic type, and neither Norwegian nor Danish was read.
ocr-remark-fraktur = Книжки, набрані готичним письмом, як багато норвезьких, данських, шведських і німецьких приблизно до 1900 року, читаються з мовою «Фрактура (готичне письмо), німецька»: її вибирають першою або єдиною, хай якою мовою написано книжку. Вона не знає æ, ø та å і читає їх як e, o та a.
# The same, where Norwegian or Danish was read: the Fraktur model of Glaukopis's server that knows æ, ø and å.
ocr-remark-fraktur-dan = Норвезькі й данські книжки, набрані готичним письмом, яких приблизно до 1900 року було багато, читаються з мовою «Фрактура (готичне письмо), норвезька й данська»: її імпортують із сервера Glaukopis і вибирають першою або єдиною, хай які мови поруч із нею. Вона знає æ, ø та å, а німецька — ні.

# Making a PDF of a stack: none of its images or texts could be made a page.
ocr-book-no-pages = Нічого не вдалося зробити сторінкою.

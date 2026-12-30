# What the core says of text read from PDFs and pictures, in English.
# See locales/README.md.

## What a file is.

ocr-kind-pdf = PDF
ocr-numbers-of-lines = Строки
ocr-numbers-of-pages = Страницы
ocr-no-headings = Ни одного заголовка не найдено: элементами становятся страницы.
ocr-kind-picture = Изображение

## When text cannot be read.

ocr-stopped = Чтение остановлено.
ocr-no-language = У Tesseract нет данных для языка «{ $language }».
ocr-no-languages = У Tesseract нет данных ни для одного языка. Импортируйте данные хотя бы одного в разделе «Настройки › Программы» или установите их менеджером пакетов вашей системы, например tesseract-data-eng в Arch.
ocr-not-pdf = «{ $file }» — не PDF.
ocr-no-pages = В «{ $file }» нет страниц.
ocr-locked = «{ $file }» защищён паролем, и его страницы нельзя отрисовать.
ocr-unreadable = «{ $file }» не удалось прочитать как PDF. Возможно, он повреждён.
ocr-page-not-drawn = Страницу { $page } не удалось отрисовать.
ocr-no-such-page = В PDF нет страницы { $page }: всего их { $pages }.
ocr-reading-gone = Прочитанное больше не хранится: прочитайте файл ещё раз.
ocr-picture-unreadable = Не удалось прочитать изображение: { $message }
ocr-not-made = Tesseract не создал { $path }.
ocr-not-made-said = Tesseract не создал { $path }. Он сообщил: { $message }
ocr-drawing = В векторном рисунке (SVG) нет изображения, с которого можно было бы прочитать текст.
ocr-child-time = Чтение файла «{ $file }» заняло больше времени, чем разрешено, и было остановлено. Возможно, файл повреждён или сделан так, что его нельзя прочитать.
ocr-child-memory = Чтение файла «{ $file }» заняло больше памяти, чем разрешено, и было остановлено. Возможно, файл повреждён или сделан так, что его нельзя прочитать.
ocr-child-failed = Не удалось прочитать файл «{ $file }»: { $message }
ocr-child-not-started = Не удалось прочитать файл «{ $file }»: не запустился процесс, в котором он читается: { $message }

## Making a PDF searchable.

ocr-searchable-locked = PDF защищён паролем, и текстовый слой в него не добавить. Его текст всё же можно загрузить в документ элементами.
ocr-searchable-unreadable = Не удалось добавить в PDF текстовый слой: { $message }
ocr-not-whole = сделанное не прочиталось обратно целиком и не сохранено.

## What the one who reads a PDF should know, before the elements are made.

ocr-remark-failed = Страницу { $page } не удалось прочитать: { $message }
ocr-remark-more-failed = { $count ->
    [one] Ещё { $count } страницу не удалось прочитать.
    [few] Ещё { $count } страницы не удалось прочитать.
    [many] Ещё { $count } страниц не удалось прочитать.
   *[other] Ещё { $count } страницы не удалось прочитать.
}
ocr-remark-empty = Текст не найден.
ocr-remark-poorly = { $count ->
    [1] Плохо прочитана одна страница: { $pages }. Другой язык, модель фрактуры для готического шрифта или другая разметка страницы могут прочитать её лучше; попробуйте, прежде чем читать её снова.
    [one] Плохо прочитана { $count } страница: { $pages }. Другой язык, модель фрактуры для готического шрифта или другая разметка страницы могут прочитать их лучше; попробуйте одну, прежде чем читать все снова.
    [few] Плохо прочитаны { $count } страницы: { $pages }. Другой язык, модель фрактуры для готического шрифта или другая разметка страницы могут прочитать их лучше; попробуйте одну, прежде чем читать все снова.
    [many] Плохо прочитано { $count } страниц: { $pages }. Другой язык, модель фрактуры для готического шрифта или другая разметка страницы могут прочитать их лучше; попробуйте одну, прежде чем читать все снова.
   *[other] Плохо прочитаны { $count } страницы: { $pages }. Другой язык, модель фрактуры для готического шрифта или другая разметка страницы могут прочитать их лучше; попробуйте одну, прежде чем читать все снова.
}

## What a reading of a PDF came to (ADR 0044).

ocr-remark-counts = { $read ->
    [0] Tesseract не прочитал ни одной страницы
    [one] Tesseract прочитал { $read } страницу
    [few] Tesseract прочитал { $read } страницы
    [many] Tesseract прочитал { $read } страниц
   *[other] Tesseract прочитал { $read } страницы
}, { $taken ->
    [0] из собственного текста PDF не взято ни одной
    [one] из собственного текста PDF взята { $taken }
    [few] из собственного текста PDF взяты { $taken }
    [many] из собственного текста PDF взято { $taken }
   *[other] из собственного текста PDF взято { $taken }
}, { $failed ->
    [0] непрочитанных нет.
    [one] { $failed } не удалось прочитать.
    [few] { $failed } не удалось прочитать.
    [many] { $failed } не удалось прочитать.
   *[other] { $failed } не удалось прочитать.
}
# Stands in the element in the place of a page that could not be read.
ocr-page-failed-line = [Эту страницу не удалось прочитать: { $message }]
ocr-why-no-tesseract = Tesseract, который читает текст на изображениях, не установлен.

## The settings in plain words, stage 1: the Fraktur models named by the languages they were trained on.

# Under pages read poorly, where the language read was once set in Gothic type, and neither Norwegian nor Danish was read.
ocr-remark-fraktur = Книги, набранные готическим шрифтом, как многие норвежские, датские, шведские и немецкие примерно до 1900 года, читаются языком «Фрактура (готический шрифт), немецкий», выбранным первым или единственным, на каком бы языке они ни были. Он не знает æ, ø и å и читает их как e, o и a.
# The same, where Norwegian or Danish was read: the Fraktur model of Glaukopis's server that knows æ, ø and å.
ocr-remark-fraktur-dan = Норвежские и датские книги, набранные готическим шрифтом, как многие примерно до 1900 года, читаются языком «Фрактура (готический шрифт), норвежский и датский», который импортируется с сервера Glaukopis и выбирается первым или единственным, какие бы языки ни стояли рядом: он знает æ, ø и å, а немецкий — нет.

# Making a PDF of a stack: none of its images or texts could be made a page.
ocr-book-no-pages = Ничего не удалось сделать страницей.

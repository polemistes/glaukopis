# What the core says of references brought in from elsewhere, in English.
# See locales/README.md.

## Where the references came from, as the list of them says: "3 references in pasted text".

core-import-pasted = вставленому тексті
core-import-files = { $count ->
    [one] { $count } файлі
    [few] { $count } файлах
    [many] { $count } файлах
   *[other] { $count } файлах
}

## Files of BibTeX and BibLaTeX.

core-import-file-not-found = Файл «{ $name }» не знайдено.
core-import-empty-entry = Рядок { $line }: запис «{ $key }» порожній, і його пропущено.
# Where in a file a reference that has no key was found.
core-import-origin-line = рядок { $line }
core-import-origin-key-line = { $key }, рядок { $line }

## What went wrong as the references were taken in, each after the reference
## it concerns: Nagy 1979 “The Best of the Achaeans”.

core-import-title = «{ $title }»
core-import-merge-gone = { $reference }: запису, з яким треба обʼєднати, більше немає

## PDF files.

core-import-not-a-pdf = { $name } — не PDF.
# The service is a name: Crossref, DataCite.
core-import-details-from = Відомості взято з { $service }.
core-import-number-unknown = У файлі знайдено номер, але в базах даних про нього нічого не відомо; відомості взято із самого файлу, і їх варто перевірити.
core-import-databases-failed = Не вдалося звернутися до баз даних ({ $error }); відомості взято із самого файлу, і їх варто перевірити.

## Zotero.

core-import-zotero-my-library = Моя бібліотека
core-import-zotero-group = Група { $id }
core-import-zotero-the-library = бібліотека { $id } у Zotero
core-import-zotero-own-library = власна бібліотека користувача в Zotero
core-import-zotero-the-collection = колекція { $key } у Zotero
core-import-zotero-unknown-base = Файл «{ $name }» не знайдено. Zotero посилається на нього з теки, яку вибрав сам і яка тут невідома.
core-import-zotero-empty-item = Запис { $key } у Zotero порожній, і його пропущено.
core-import-zotero-alone = { $count ->
    [one] { $count } файл або нотатка в Zotero не належить жодному джерелу, і його пропущено.
    [few] { $count } файли й нотатки в Zotero не належать жодному джерелу, і їх пропущено.
    [many] { $count } файлів і нотаток у Zotero не належать жодному джерелу, і їх пропущено.
   *[other] { $count } файлу або нотатки в Zotero не належить жодному джерелу, і їх пропущено.
}
# The role is Zotero's own name for it: "recipient", "reviewed author".
core-import-zotero-not-a-field = Zotero називає { $name } як { $role }, а BibLaTeX не має для цього поля. Імʼя пропущено.
core-import-zotero-collaborator = Zotero називає { $name } у ролі { $role }, для якої BibLaTeX не має поля. Імʼя записано з роллю «За участі», а його власну роль не збережено.
core-import-zotero-collaborator-unnamed = Zotero називає { $name } у ролі, якій не дає назви, а BibLaTeX не має для неї поля. Імʼя записано з роллю «За участі».
core-import-zotero-left-out = Поле Zotero «{ $field }» не має відповідника в BibLaTeX, і його пропущено: { $value }

## Zotero's database.

core-import-zotero-no-database = база даних Zotero ({ $file }) у { $path }
core-import-zotero-copying = копіювання { $path } до тимчасової теки
core-import-zotero-locked = Zotero тримає { $path } замкненим, поки працює, тому прочитати його не вдалося. Закрийте Zotero й імпортуйте ще раз
core-import-zotero-empty = файл порожній
core-import-zotero-disturbed = Zotero писав у свою базу даних, поки її читали. Якщо чогось бракує, закрийте Zotero та імпортуйте знову.
core-import-zotero-backup-read = Не вдалося прочитати базу даних Zotero ({ $error }). Натомість прочитано її резервну копію, { $backup }: того, що змінилося в Zotero після її створення, бракує.
core-import-zotero-backup-read-locked = Zotero тримає свою базу даних замкненою, поки працює, тому прочитати її не вдалося. Натомість прочитано її резервну копію, { $backup }: того, що змінено в Zotero відтоді, як зроблено копію, бракує. Щоб прочитати саму базу даних, закрийте Zotero й імпортуйте ще раз.
core-import-zotero-not-a-database = { $path } — не база даних Zotero.
core-import-zotero-unreadable = База даних Zotero має форму, яку тут не вдається прочитати: { $what }. Якщо її записала стара версія Zotero, досить один раз відкрити її в сучасній, і вона оновиться.
core-import-zotero-unreadable-version = База даних Zotero має форму, яку тут не вдається прочитати (версія { $version } бази даних Zotero): { $what }. Якщо її записала стара версія Zotero, досить один раз відкрити її в сучасній, і вона оновиться.
core-import-zotero-no-table = бракує таблиці «{ $table }»
core-import-zotero-no-column = таблиця «{ $table }» не має стовпця «{ $column }»
# What is lacking where a table is not there: one of the six below.
core-import-zotero-no-optional = База даних Zotero не має таблиці «{ $table }» відомої тут форми: { $consequence }.
core-import-zotero-no-bin = записи в кошику Zotero не відрізнити від решти
core-import-zotero-no-collections = колекції не прочитано
core-import-zotero-no-attachments = вкладені файли не прочитано
core-import-zotero-no-notes = нотатки не прочитано
core-import-zotero-no-keywords = ключові слова не прочитано
core-import-zotero-no-group-names = назви групових бібліотек невідомі

## PDF files, as they are read for a reference.

core-import-pdf-empty = Файл «{ $name }» порожній.
core-import-pdf-not-a-pdf = Файл «{ $name }» — не PDF.
core-import-pdf-not-started = «{ $name }» не вдалося прочитати, бо не вдалося запустити процес, у якому його читати: { $message }
core-import-pdf-unreadable = Не вдалося прочитати файл: він пошкоджений, захищений паролем або завеликий.
core-import-pdf-scan = Файл не має текстового шару: це скан.
core-import-pdf-from-file = Відомості взято із самого файлу, а не з каталогу, і їх варто перевірити.
core-import-pdf-from-metadata = У файлі не знайдено ні DOI, ні ISBN; відомості взято з метаданих самого файлу, і їх варто перевірити.
core-import-pdf-unknown = У файлі не знайдено ні DOI, ні ISBN, а його метадані не кажуть, що це: відомості доведеться заповнити самим.

## Tables, from files of text and of sheets.

core-import-table-too-large = Файл має { $size } МБ. Таблиця читається з файлу щонайбільше { $most } МБ.
core-import-table-kinds = Таблиці читаються з CSV та іншого тексту зі значеннями, розділеними комами, крапками з комою або табуляцією, а також з аркушів LibreOffice (.ods) та Excel (.xlsx, .xls).
core-import-table-empty = У файлі нічого немає.
# The rows are a number, or where the counting was given up, the message below.
core-import-table-rows = { $rows ->
    [one] Таблиця має { $rows } рядок. Таблиця в тексті може мати щонайбільше { $most }: це не електронна таблиця.
    [few] Таблиця має { $rows } рядки. Таблиця в тексті може мати щонайбільше { $most }: це не електронна таблиця.
    [many] Таблиця має { $rows } рядків. Таблиця в тексті може мати щонайбільше { $most }: це не електронна таблиця.
   *[other] Таблиця має { $rows } рядків. Таблиця в тексті може мати щонайбільше { $most }: це не електронна таблиця.
}
core-import-table-columns = { $columns ->
    [one] Таблиця має { $columns } стовпець. Таблиця в тексті може мати щонайбільше { $most }: це не електронна таблиця.
    [few] Таблиця має { $columns } стовпці. Таблиця в тексті може мати щонайбільше { $most }: це не електронна таблиця.
    [many] Таблиця має { $columns } стовпців. Таблиця в тексті може мати щонайбільше { $most }: це не електронна таблиця.
   *[other] Таблиця має { $columns } стовпців. Таблиця в тексті може мати щонайбільше { $most }: це не електронна таблиця.
}
core-import-table-more-than = понад { $count }

## Files brought in, to become documents.

core-import-document-stopped = Читання зупинено.
core-import-pdfs-stopped = Зʼясування, що це за файли, зупинено. Нічого не додано.
core-import-document-kind = Файл «{ $file }» не того типу, який можна внести. Внести можна Word (DOCX), OpenDocument (ODT), Markdown, HTML, LaTeX, RTF, EPUB, Org, reStructuredText, Typst і простий текст.
core-import-document-too-large = «{ $file }» більший за 50 МБ, а це більше, ніж можна внести.
core-import-document-too-deep = «{ $file }» має завелику вкладеність, щоб його внести: його частини лежать одна в одній глибше, ніж можна прочитати, на кілька сотень рівнів. Сторінку, збережену з вебсайту, можна зберегти знову як простий HTML або скопіювати її текст у новий документ.
# The kind is the kind of file: Word (DOCX), plain text.
core-import-document-unreadable = «{ $file }» не вдалося прочитати як { $kind }. Можливо, він пошкоджений або іншого типу, ніж каже його назва. Pandoc, який його читає, сказав: { $message }
core-import-document-pandoc-unreadable = те, що Pandoc зробив із «{ $file }», не вдалося прочитати: { $error }
# The title of a document made of a file that has none, nor a name.
core-import-document-untitled = Без назви
core-import-document-plain-text = простий текст
core-import-document-notebook = блокнот Jupyter

## What the one who brings a file in should know of it.

core-import-document-found = { $count ->
    [one] { $made ->
        [all] Знайдено { $count } цитування, ще не привʼязане до жодного з ваших джерел, зроблене менеджером бібліографії. Воно стоїть як текст, яким було написане, і його можна переглянути, коли файл буде внесено, і пізніше.
       *[none] Знайдено { $count } цитування, ще не привʼязане до жодного з ваших джерел. Воно стоїть як текст, яким було написане, і його можна переглянути, коли файл буде внесено, і пізніше.
    }
    [few] { $made ->
        [all] Знайдено { $count } цитування, ще не привʼязані до ваших джерел, усі зроблені менеджером бібліографії. Вони стоять як текст, яким були написані, і їх можна переглянути, коли файл буде внесено, і пізніше.
        [some] Знайдено { $count } цитування, ще не привʼязані до ваших джерел, { $some } з них зроблено менеджером бібліографії. Вони стоять як текст, яким були написані, і їх можна переглянути, коли файл буде внесено, і пізніше.
       *[none] Знайдено { $count } цитування, ще не привʼязані до ваших джерел. Вони стоять як текст, яким були написані, і їх можна переглянути, коли файл буде внесено, і пізніше.
    }
    [many] { $made ->
        [all] Знайдено { $count } цитувань, ще не привʼязаних до ваших джерел, усі зроблені менеджером бібліографії. Вони стоять як текст, яким були написані, і їх можна переглянути, коли файл буде внесено, і пізніше.
        [some] Знайдено { $count } цитувань, ще не привʼязаних до ваших джерел, { $some } з них зроблено менеджером бібліографії. Вони стоять як текст, яким були написані, і їх можна переглянути, коли файл буде внесено, і пізніше.
       *[none] Знайдено { $count } цитувань, ще не привʼязаних до ваших джерел. Вони стоять як текст, яким були написані, і їх можна переглянути, коли файл буде внесено, і пізніше.
    }
   *[other] { $made ->
        [all] Знайдено { $count } цитування, ще не привʼязаного до ваших джерел, усі зроблені менеджером бібліографії. Вони стоять як текст, яким були написані, і їх можна переглянути, коли файл буде внесено, і пізніше.
        [some] Знайдено { $count } цитування, ще не привʼязаного до ваших джерел, { $some } з них зроблено менеджером бібліографії. Вони стоять як текст, яким були написані, і їх можна переглянути, коли файл буде внесено, і пізніше.
       *[none] Знайдено { $count } цитування, ще не привʼязаного до ваших джерел. Вони стоять як текст, яким були написані, і їх можна переглянути, коли файл буде внесено, і пізніше.
    }
}
core-import-document-endnote = { $count ->
    [one] { $count } цитування, зроблене EndNote, внесено як текст, який воно показує, і його немає серед непривʼязаних цитувань: того, що EndNote каже про праці, не вдалося прочитати.
    [few] { $count } цитування, зроблені EndNote, внесено як текст, який вони показують, і їх немає серед непривʼязаних цитувань: того, що EndNote каже про праці, не вдалося прочитати.
    [many] { $count } цитувань, зроблених EndNote, внесено як текст, який вони показують, і їх немає серед непривʼязаних цитувань: того, що EndNote каже про праці, не вдалося прочитати.
   *[other] { $count } цитування, зробленого EndNote, внесено як текст, який вони показують, і їх немає серед непривʼязаних цитувань: того, що EndNote каже про праці, не вдалося прочитати.
}
core-import-document-bookmarks = { $count ->
    [one] Файл тримає { $count } цитування в закладці, і того, що воно цитує, не вдалося прочитати: це текст, як він є. Zotero зберігає їх інакше, якщо так задано в його параметрах документа.
    [few] Файл тримає { $count } цитування в закладках, і того, що вони цитують, не вдалося прочитати: це текст, як він є. Zotero зберігає їх інакше, якщо так задано в його параметрах документа.
    [many] Файл тримає { $count } цитувань у закладках, і того, що вони цитують, не вдалося прочитати: це текст, як він є. Zotero зберігає їх інакше, якщо так задано в його параметрах документа.
   *[other] Файл тримає { $count } цитування в закладках, і того, що вони цитують, не вдалося прочитати: це текст, як він є. Zotero зберігає їх інакше, якщо так задано в його параметрах документа.
}
core-import-document-bibliography = У файлі є бібліографія, під заголовком «{ $heading }». Її внесено як текст, як і решту. Glaukopis складає власну бібліографію з того, що цитується.
core-import-document-bibliography-made = У файлі є бібліографія, складена його менеджером бібліографії. Її внесено як текст, як і решту. Glaukopis складає власну бібліографію з того, що цитується.
core-import-document-tracked = У файлі є відстежувані зміни. Текст внесено таким, яким він є, коли всі ці зміни прийнято.
core-import-document-comments = У файлі є коментарі на полях; їх пропущено.
core-import-document-heading-notes = { $count ->
    [one] { $count } примітка до заголовка стоїть на початку тексту під ним: заголовок не може мати примітки.
    [few] { $count } примітки до заголовків стоять на початку тексту під ними: заголовок не може мати примітки.
    [many] { $count } приміток до заголовків стоять на початку тексту під ними: заголовок не може мати примітки.
   *[other] { $count } примітки до заголовків стоять на початку тексту під ними: заголовок не може мати примітки.
}
core-import-document-headings = { $count ->
    [one] { $count } заголовок у цитаті, списку чи таблиці внесено як абзац жирним.
    [few] { $count } заголовки в цитаті, списку чи таблиці внесено як абзаци жирним.
    [many] { $count } заголовків у цитаті, списку чи таблиці внесено як абзаци жирним.
   *[other] { $count } заголовка в цитаті, списку чи таблиці внесено як абзаци жирним.
}
core-import-document-rules = { $count ->
    [one] Пропущено { $count } горизонтальну лінію.
    [few] Пропущено { $count } горизонтальні лінії.
    [many] Пропущено { $count } горизонтальних ліній.
   *[other] Пропущено { $count } горизонтальної лінії.
}
core-import-document-raw = { $count ->
    [one] Пропущено { $count } фрагмент коду HTML або TeX.
    [few] Пропущено { $count } фрагменти коду HTML або TeX.
    [many] Пропущено { $count } фрагментів коду HTML або TeX.
   *[other] Пропущено { $count } фрагмента коду HTML або TeX.
}
core-import-document-pictures-wanting = { $count ->
    [one] { $count } зображення, яке є у файлі, немає в прочитаному тексті, і його пропущено. Воно може стояти в колонтитулі або всередині малюнка.
    [few] { $count } зображень, які є у файлі, немає в прочитаному тексті, і їх пропущено. Вони можуть стояти в колонтитулах або всередині малюнка.
    [many] { $count } зображень, які є у файлі, немає в прочитаному тексті, і їх пропущено. Вони можуть стояти в колонтитулах або всередині малюнка.
   *[other] { $count } зображення, які є у файлі, немає в прочитаному тексті, і їх пропущено. Вони можуть стояти в колонтитулах або всередині малюнка.
}

## A picture of a file brought in that is left out, and why.

core-import-document-picture-left-out = Зображення «{ $name }» пропущено: { $why }.
core-import-document-picture-kind = воно такого типу, який не читається ({ $kind })
core-import-document-picture-not-read = це не зображення того типу, що читається
core-import-document-picture-unreadable = його не вдалося прочитати
core-import-document-picture-network = воно в мережі, а звідти нічого не береться
core-import-document-picture-not-taken-out = його не вдалося видобути з файлу
core-import-document-picture-outside = воно не у файлі, а деінде на цьому компʼютері, і звідти не береться
core-import-document-picture-outside-folder = воно лежить поза текою внесеного файлу, а беруться лише файли з його власної теки й нижче
core-import-document-picture-not-found = його не знайдено там, де каже внесений файл
core-import-document-picture-too-large = воно більше за 50 МБ
core-import-document-picture-file-unreadable = файл не вдалося прочитати

## What a file brought in takes in from other files (LaTeX's \input, the includes
## of reStructuredText, Org, AsciiDoc and Typst), and what was left out.
## $name is the file as the file brought in names it.

core-import-document-include-outside = Файл «{ $name }», який береться до тексту, лежить поза текою внесеного файлу, і його пропущено: внесений файл читає лише файли зі своєї теки й нижче.
core-import-document-include-not-found = Файл «{ $name }», який береться до тексту, не знайдено в теці внесеного файлу, і його пропущено.
core-import-document-include-network = «{ $name }», що береться до тексту, лежить у мережі, а звідти нічого не отримується: його пропущено.
core-import-document-include-unreadable = Файл «{ $name }», який береться до тексту, не вдалося прочитати як текст (UTF-8), і його пропущено.
core-import-document-include-circle = Файл «{ $name }» бере до тексту сам себе, через файли, які бере; його прочитано один раз.
core-import-document-include-too-deep = Файл «{ $name }» пропущено: взяті файли беруть інші, і їхня вкладеність перевищує { $count }.
core-import-document-include-too-large = Файл «{ $name }» пропущено: разом із взятими файлами він був би більший за 50 МБ.
# A Typst module imported as a whole (#import "file.typ" or #import "file.typ" as name).
core-import-document-include-module = Файл Typst «{ $name }» імпортовано цілим, під власною назвою, чого тут не читають; його пропущено. Те, що імпортується з нього за назвами, читається.

## A file of text that is neither UTF-8 nor UTF-16, brought in as references, a document or a table.

# $name is the name of the file.
core-import-read-as-western = «{ $name }» записано не в UTF-8 і не в UTF-16, тож його прочитано як західноєвропейський (Windows-1252). Літери інших абеток могли вийти хибними: щоб бути певними, збережіть файл як UTF-8 і внесіть його знову.

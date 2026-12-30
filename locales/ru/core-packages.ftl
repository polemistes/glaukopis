# What the core says of languages of spelling and of OCR that are imported
# (ADR 0032). See locales/README.md.

# $message is what was wrong with it.
core-packages-manifest = Не удаётся прочитать опись пакета: { $message }
# $file is the name of the file; $message what was wrong with it.
core-packages-not-zip = Не удаётся прочитать «{ $file }» как файл zip: { $message }
core-packages-too-large = Файл «{ $file }» больше, чем может быть языковой пакет.
core-packages-nothing = В выбранном нет ни словаря орфографии (файлы .aff и .dic), ни данных для Tesseract (файл .traineddata).
# $name is the name a package would give its files.
core-packages-bad-name = «{ $name }» не может быть названием языка: оно состоит из букв, цифр, _ и - и начинается с языка, как nb_NO или nor.
core-packages-empty = Файл «{ $file }» пуст.
# $url is the address; $status the number the server answered with.
core-packages-fetch-status = Не удалось скачать { $url }: сервер ответил { $status }.
# $server is the address of the server, or the folder.
core-packages-index = Не удаётся прочитать, что предлагает { $server }: { $message }
core-packages-checksum = «{ $file }» — не то, что обещал сервер. Ничего не импортировано; попробуйте ещё раз позже.
# What the site says is the newest version of Glaukopis (record 0099). $server is its address.
core-packages-version = Не удаётся прочитать, что { $server } говорит о самой новой версии: { $message }

# What the core says of languages of spelling and of OCR that are imported
# (ADR 0032). See locales/README.md.

# $message is what was wrong with it.
core-packages-manifest = Не вдалося прочитати опис вмісту пакунка: { $message }
# $file is the name of the file; $message what was wrong with it.
core-packages-not-zip = Не вдалося прочитати «{ $file }» як файл zip: { $message }
core-packages-too-large = «{ $file }» більший, ніж може бути мовний пакунок.
core-packages-nothing = У вибраному немає ні словника правопису (файли .aff і .dic), ні даних для Tesseract (файл .traineddata).
# $name is the name a package would give its files.
core-packages-bad-name = «{ $name }» не може бути назвою мови: назва складається з літер, цифр, _ та - і починається з мови, наприклад nb_NO або nor.
core-packages-empty = «{ $file }» порожній.
# $url is the address; $status the number the server answered with.
core-packages-fetch-status = Не вдалося отримати { $url }: сервер відповів { $status }.
# $server is the address of the server, or the folder.
core-packages-index = Не вдалося прочитати, що пропонує { $server }: { $message }
core-packages-checksum = «{ $file }» не такий, як казав сервер. Нічого не імпортовано; спробуйте пізніше.
# What the site says is the newest version of Glaukopis (record 0099). $server is its address.
core-packages-version = Не вдалося прочитати, що { $server } каже про найновішу версію: { $message }

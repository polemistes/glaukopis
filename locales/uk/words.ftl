# The words of a language made into a document, to be read through and
# mended in Glaukopis, and written back as Fluent files (ADR 0034). In the
# settings of languages, and over such a document. See locales/README.md.

words-title = Створити документ для перекладу слів Glaukopis
words-hint = Для тих, хто перекладає інтерфейс Glaukopis. Так само кожен може змінити слова інтерфейсу своєю мовою у власній копії Glaukopis.
words-language = Мова
words-make = Створити документ
words-making = Створення…
words-make-failed = Не вдалося створити документ зі словами
# $language is the name of the language: "Norwegian Bokmål".
words-project-name = Слова: { $language }
words-not-a-project = У цьому документі немає слів Glaukopis.
words-bar = Слова Glaukopis, мова: { $language }. Змінюйте слова під англійськими; змінене записується назад у файли Fluent.
words-write = Записати у файли Fluent…
words-writing = Запис…
words-write-choose = Тека з файлами Fluent цієї мови
words-write-failed = Не вдалося записати слова
# $count is how many messages; $files how many files.
words-written = { $count ->
    [0] Нічого не змінено й нічого не записано.
    [one] Записано { $count } повідомлення, у { $files ->
        [one] { $files } файл
        [few] { $files } файли
        [many] { $files } файлів
       *[other] { $files } файлу
    }.
    [few] Записано { $count } повідомлення, у { $files ->
        [one] { $files } файл
        [few] { $files } файли
        [many] { $files } файлів
       *[other] { $files } файлу
    }.
    [many] Записано { $count } повідомлень, у { $files ->
        [one] { $files } файл
        [few] { $files } файли
        [many] { $files } файлів
       *[other] { $files } файлу
    }.
   *[other] Записано { $count } повідомлення, у { $files ->
        [one] { $files } файл
        [few] { $files } файли
        [many] { $files } файлів
       *[other] { $files } файлу
    }.
}
words-result-title = Записані слова
words-conflicts = Змінено у файлах, відколи створено документ; залишено так, як у файлах
words-refused = Не записано: треба виправити в документі
# $detail says more: the variables it has and must have, the plural forms it lacks.
words-refused-fluent = це не правильний Fluent: { $detail }
words-refused-variables = його змінні не такі, як в англійському: { $detail }
words-refused-reference = він посилається на { $detail }, а англійський — ні
words-refused-plurals = його форми множини не такі, як у цій мові: { $detail }
words-refused-missing = в англійській такого повідомлення немає або його тексту не написано
words-refused-file = файл { $detail } після цього не прочитався б

# Putting the changed words to use at once, without a new version of
# Glaukopis (ADR 0035): they are written into the data directory and laid
# over the words Glaukopis came with.
words-use = Уживати їх уже зараз
words-using = Введення в ужиток…
words-use-hint = Змінене вами одразу вводиться в ужиток замість слів, з якими прийшла програма Glaukopis, без нової версії. Файли Fluent при цьому не записуються.
words-use-failed = Не вдалося ввести слова в ужиток
# $count is how many messages.
words-used = { $count ->
    [0] Нічого не змінено й нічого не введено в ужиток.
    [one] Тепер уживається { $count } повідомлення.
    [few] Тепер уживаються { $count } повідомлення.
    [many] Тепер уживаються { $count } повідомлень.
   *[other] Тепер уживаються { $count } повідомлення.
}
words-used-title = Слова, введені в ужиток
words-used-refused = Не введено в ужиток: треба виправити в документі
# $languages are the names of the languages: "English, Norwegian Bokmål".
words-own-in-use = Замість слів, з якими прийшла програма Glaukopis, уживаються змінені вами. Мови: { $languages }.
words-own-remove = Прибрати їх
words-own-remove-title = Прибрати змінені вами слова?
words-own-remove-message = Слова, які ви ввели в ужиток, прибираються, і знову вживаються ті, з якими прийшла програма Glaukopis. Мови: { $languages }. Документи зі словами залишаються.
words-own-removed = Знову вживаються слова, з якими прийшла програма Glaukopis.
words-own-remove-failed = Не вдалося прибрати змінені вами слова

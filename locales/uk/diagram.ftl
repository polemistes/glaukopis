# A document as a diagram: the elements on a canvas, their branches and associations.

diagram-map = Схема
diagram-idea = Назва
diagram-new-here = Новий елемент тут
diagram-open-as-map = Увійти
diagram-show-all = Показати всю схему
diagram-tidy = Упорядкувати всю схему
# The keys are shown as keys, where the variables stand.
diagram-hint-empty = { $alt }+{ $enter } додає елемент після виділеного · { $alt }+{ $shift }+{ $enter } — під ним · двічі клацніть, щоб писати
diagram-hint-linking = Клацніть елемент, з яким повʼязати, або перейдіть до нього стрілками й натисніть { $enter } · { $esc } — вийти
diagram-link-handle = Перетягніть до іншого елемента, щоб повʼязати їх

## The view

diagram-view = Вигляд
diagram-zoom-out = Зменшити
diagram-zoom-in = Збільшити
diagram-actual-size = Справжній розмір
# How large the diagram is shown, in hundredths of its size.
diagram-zoom = { $percent } %

## Copying and pasting elements.

diagram-copied = { $count ->
    [one] Скопійовано { $count } елемент з усім, що під ним
    [few] Скопійовано { $count } елементи з усім, що під ними
    [many] Скопійовано { $count } елементів з усім, що під ними
   *[other] Скопійовано { $count } елемента з усім, що під ними
}
diagram-cut = { $count ->
    [one] Вирізано { $count } елемент: він перейде туди, де ви його вставите
    [few] Вирізано { $count } елементи: вони перейдуть туди, де ви їх вставите
    [many] Вирізано { $count } елементів: вони перейдуть туди, де ви їх вставите
   *[other] Вирізано { $count } елемента: вони перейдуть туди, де ви їх вставите
}
diagram-paste-here = Вставити сюди
diagram-nothing-copied = Ще нічого не скопійовано
diagram-pasted-elsewhere = Скопійоване — з іншого документа, і сюди його вставити не можна

## Fewer words, stage 2 (agent "chrome"): the words of the menus.

# The tooltips of the mark that folds an element in the diagram.
diagram-unfold-sub = Розгорнути дочірні елементи
diagram-fold-sub = Згорнути дочірні елементи

## The diagram as a picture (2026-10-26).

diagram-save-svg = Зберегти схему як SVG…
diagram-save-image = Зберегти схему як зображення…
diagram-save-svg-title = Зберегти схему як SVG
diagram-save-image-title = Зберегти схему як зображення
diagram-file-svg = SVG
diagram-file-png = Зображення PNG
# $name is the name of the file.
diagram-saved = Схему збережено як «{ $name }»
diagram-saved-size = Схему збережено як «{ $name }», { $width } × { $height } пікселів
diagram-saved-no-fonts = Шрифти не вдалося вкласти у файл: він показується шрифтами того, хто його відкриває.
diagram-save-failed = Не вдалося зберегти схему
diagram-too-large-for-image = Схема завелика для зображення: збережіть її як SVG.

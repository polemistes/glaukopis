# A document as a diagram: the elements on a canvas, their branches and associations.

diagram-map = Схема
diagram-idea = Название
diagram-new-here = Новый элемент здесь
diagram-open-as-map = Войти
diagram-show-all = Показать всю схему
diagram-tidy = Упорядочить всю схему
# The keys are shown as keys, where the variables stand.
diagram-hint-empty = { $alt }+{ $enter } — новый элемент после выделенного · { $alt }+{ $shift }+{ $enter } — под ним · двойной щелчок — писать
diagram-hint-linking = Щёлкните элемент, с которым связать, или перейдите к нему стрелками и нажмите { $enter } · { $esc } — выйти
diagram-link-handle = Перетащите к другому элементу, чтобы связать их

## The view

diagram-view = Масштаб
diagram-zoom-out = Уменьшить
diagram-zoom-in = Увеличить
diagram-actual-size = Реальный размер
# How large the diagram is shown, in hundredths of its size.
diagram-zoom = { $percent } %

## Copying and pasting elements.

diagram-copied = { $count ->
    [one] Скопирован { $count } элемент со всем, что под ним
    [few] Скопированы { $count } элемента со всем, что под ними
    [many] Скопировано { $count } элементов со всем, что под ними
   *[other] Скопированы { $count } элемента со всем, что под ними
}
diagram-cut = { $count ->
    [one] Вырезан { $count } элемент: он переместится туда, куда его вставят
    [few] Вырезаны { $count } элемента: они переместятся туда, куда их вставят
    [many] Вырезано { $count } элементов: они переместятся туда, куда их вставят
   *[other] Вырезаны { $count } элемента: они переместятся туда, куда их вставят
}
diagram-paste-here = Вставить здесь
diagram-nothing-copied = Пока ничего не скопировано
diagram-pasted-elsewhere = Скопированное — из другого документа, и сюда его вставить нельзя

## Fewer words, stage 2 (agent "chrome"): the words of the menus.

# The tooltips of the mark that folds an element in the diagram.
diagram-unfold-sub = Развернуть подэлементы
diagram-fold-sub = Свернуть подэлементы

## The diagram as a picture (2026-10-26).

diagram-save-svg = Сохранить схему как SVG…
diagram-save-image = Сохранить схему как изображение…
diagram-save-svg-title = Сохранить схему как SVG
diagram-save-image-title = Сохранить схему как изображение
diagram-file-svg = SVG
diagram-file-png = Изображение PNG
# $name is the name of the file.
diagram-saved = Схема сохранена в файл «{ $name }»
diagram-saved-size = Схема сохранена в файл «{ $name }», { $width } × { $height } пикселей
diagram-saved-no-fonts = Не удалось поместить шрифты в файл: он показывается шрифтами того, кто его откроет.
diagram-save-failed = Не удалось сохранить схему
diagram-too-large-for-image = Схема слишком велика для изображения: сохраните её как SVG.

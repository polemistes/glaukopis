# The writer's own labels of elements (a character, a place, an idea…), each with a name and a colour. They change nothing that is printed: what an element is in the document is said by Set as. The messages are named kinds, as the code names them.

kinds-kind = Метка
# For those who hear it read: what an element is in the document, at its name. $name: the element's name; $part: Chapter, Abstract.
kinds-what-it-is = { $name }: { $part }
kinds-what-it-is-nothing = { $name }: по месту, где стоит
kinds-title = Метки
kinds-subtitle = Ваши собственные метки для элементов этого документа, каждая со своим цветом. На печать они не влияют.
kinds-new = Новая метка
kinds-new-ellipsis = Новая метка…
kinds-change = Изменить метку
kinds-manage = Метки этого документа…
kinds-none-of-them = Никакой
kinds-none = Меток пока нет. Метка — это название и цвет, которые вы сами даёте элементам: персонаж, место, мысль.
kinds-name = Название
kinds-name-taken = Метка с таким названием уже есть.
kinds-colour = Цвет
kinds-colour-teal = Бирюзовый
kinds-colour-amber = Янтарный
kinds-colour-violet = Фиолетовый
kinds-colour-rose = Розовый
kinds-colour-green = Зелёный
kinds-colour-blue = Синий
kinds-colour-rust = Ржавый
kinds-colour-olive = Оливковый
kinds-colour-slate = Грифельный
kinds-colour-plum = Сливовый
kinds-template = Начальный текст
kinds-template-hint = Элемент без текста, которому дана эта метка, начинается с этих строк, по абзацу на каждую.
kinds-begins = Вид абзаца
kinds-create = Создать
kinds-elements = { $count ->
    [one] { $count } элемент
    [few] { $count } элемента
    [many] { $count } элементов
   *[other] { $count } элемента
}
kinds-delete-title = Удалить метку «{ $name }»?
kinds-delete-message = { $count ->
    [0] Элементов с этой меткой нет.
    [one] { $count } элемент с этой меткой останется без метки.
    [few] { $count } элемента с этой меткой останутся без метки.
    [many] { $count } элементов с этой меткой останутся без метки.
   *[other] { $count } элемента с этой меткой останутся без метки.
}

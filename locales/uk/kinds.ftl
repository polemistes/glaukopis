# The writer's own labels of elements (a character, a place, an idea…), each with a name and a colour. They change nothing that is printed: what an element is in the document is said by Set as. The messages are named kinds, as the code names them.

kinds-kind = Мітка
# For those who hear it read: what an element is in the document, at its name. $name: the element's name; $part: Chapter, Abstract.
kinds-what-it-is = { $name }: { $part }
kinds-what-it-is-nothing = { $name }: за своїм місцем
kinds-title = Мітки
kinds-subtitle = Власні мітки для елементів цього документа, кожна зі своїм кольором. У тому, що друкується, вони нічого не змінюють.
kinds-new = Нова мітка
kinds-new-ellipsis = Нова мітка…
kinds-change = Змінити мітку
kinds-manage = Мітки цього документа…
kinds-none-of-them = Жодного
kinds-none = Міток ще немає. Мітка — це ваші назва й колір для елементів: персонаж, місце, ідея.
kinds-name = Назва
kinds-name-taken = Мітка з такою назвою вже є.
kinds-colour = Колір
kinds-colour-teal = Бірюзовий
kinds-colour-amber = Бурштиновий
kinds-colour-violet = Фіолетовий
kinds-colour-rose = Рожевий
kinds-colour-green = Зелений
kinds-colour-blue = Синій
kinds-colour-rust = Іржавий
kinds-colour-olive = Оливковий
kinds-colour-slate = Сизий
kinds-colour-plum = Сливовий
kinds-template = Початковий текст
kinds-template-hint = Елемент без тексту, якому дано цю мітку, починається з цих рядків, кожен окремим абзацом.
kinds-begins = Вид абзацу
kinds-create = Створити
kinds-elements = { $count ->
    [one] { $count } елемент
    [few] { $count } елементи
    [many] { $count } елементів
   *[other] { $count } елемента
}
kinds-delete-title = Видалити мітку «{ $name }»?
kinds-delete-message = { $count ->
    [0] Жоден елемент не має цієї мітки.
    [one] { $count } елемент із цією міткою залишиться без мітки.
    [few] { $count } елементи із цією міткою залишаться без мітки.
    [many] { $count } елементів із цією міткою залишаться без мітки.
   *[other] { $count } елемента із цією міткою залишаться без мітки.
}

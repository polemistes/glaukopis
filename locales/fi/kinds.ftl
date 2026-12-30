# The writer's own labels of elements (a character, a place, an idea…), each with a name and a colour. They change nothing that is printed: what an element is in the document is said by Set as. The messages are named kinds, as the code names them.

kinds-kind = Nimilappu
# For those who hear it read: what an element is in the document, at its name. $name: the element's name; $part: Chapter, Abstract.
kinds-what-it-is = { $name }: { $part }
kinds-what-it-is-nothing = { $name }: sellaisenaan
kinds-title = Nimilaput
kinds-subtitle = Omia nimilappuja tämän asiakirjan elementeille, kullakin oma värinsä. Ne eivät muuta mitään, mitä tulostetaan.
kinds-new = Uusi nimilappu
kinds-new-ellipsis = Uusi nimilappu…
kinds-change = Muuta nimilappua
kinds-manage = Tämän asiakirjan nimilaput…
kinds-none-of-them = Ei mitään
kinds-none = Ei vielä nimilappuja. Nimilappu on oma nimi ja väri elementeille: henkilö, paikka, ajatus.
kinds-name = Nimi
kinds-name-taken = Samanniminen nimilappu on jo olemassa.
kinds-colour = Väri
kinds-colour-teal = Sinivihreä
kinds-colour-amber = Meripihka
kinds-colour-violet = Violetti
kinds-colour-rose = Roosa
kinds-colour-green = Vihreä
kinds-colour-blue = Sininen
kinds-colour-rust = Ruoste
kinds-colour-olive = Oliivi
kinds-colour-slate = Liuskekivi
kinds-colour-plum = Luumu
kinds-template = Alkuteksti
kinds-template-hint = Kun tekstitön elementti saa tämän nimilapun, se alkaa näillä riveillä, yksi kappale kustakin.
kinds-begins = Kappalelaji
kinds-create = Luo
kinds-elements = { $count ->
    [one] { $count } elementti
   *[other] { $count } elementtiä
}
kinds-delete-title = Poistetaanko nimilappu ”{ $name }”?
kinds-delete-message = { $count ->
    [0] Millään elementillä ei ole tätä nimilappua.
    [one] Yksi elementti, jolla on tämä nimilappu, jää ilman nimilappua.
   *[other] { $count } elementtiä, joilla on tämä nimilappu, jää ilman nimilappua.
}

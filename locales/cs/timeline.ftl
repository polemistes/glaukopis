# Timelines: when elements are, and a document seen along an axis of time.

timeline-title = Časová osa
timeline-view = Časová osa
timeline-settings = Časová osa
timeline-axis = Osa
timeline-axis-dates = Data
timeline-axis-units = Vlastní jednotky
timeline-dates-hint = Roky, kde je třeba s BC: 431 BC, c. 480 BCE, May 1453, 1453-05-29, 5th century BC. Česká jména měsíců a „př. n. l.“ se zatím nečtou.
timeline-unit = Název jednotky
timeline-units-hint = Časy jsou počty jednotek: Rok 12, Den 3, nebo jen 12. Mohou být záporné.
timeline-lanes = Pruhy
timeline-lanes-given = Každý podprvek prvku v zobrazení je pruh, dokud nezvolíte jinak. Pruh obsahuje, co je umístěno v jeho větvi; jeho vlastní umístění, má-li nějaké, je rozpětí pruhu.
timeline-lanes-chosen = Pruhy, které jste zvolili, v pořadí textu.
timeline-lanes-reset = Opět každý podprvek prvku v zobrazení
timeline-one-lane = Jeden pruh
timeline-each-child = { $count ->
    [one] Jeho podprvek jako pruh
    [few] Každý z { $count } podprvků jako pruh
   *[other] Každý z { $count } podprvků jako pruh
}
timeline-no-branches = Prvek v zobrazení pod sebou zatím nic nemá.
timeline-lanes-by-kind = Pruhy podle štítku
timeline-lanes-by-kind-hint = Každý prvek s týmž štítkem jako samostatný pruh: každá postava, každé místo.
timeline-each-of-kind = Každý jako pruh
timeline-chronology = Přidat do dokumentu chronologii
timeline-chronology-title = Chronologie
timeline-chronology-when = Kdy
timeline-chronology-what = Co
timeline-chronology-made = Do dokumentu byla přidána chronologie
timeline-elsewhere = Jinde v dokumentu
timeline-elsewhere-chosen = Pruhy jsou zvoleny: co nestojí v žádném z nich, stojí zde. Stisknutím zvolíte pruhy znovu.
timeline-ordered = V pořadí, bez dat
timeline-unplaced = { $count ->
    [one] Jeden prvek nelze umístit:
    [few] { $count } prvky nelze umístit:
   *[other] { $count } prvků nelze umístit:
}
timeline-contradiction = nemůže být tam, kde říká, že je
# Dragging what is placed, and placing what is not.
timeline-moving = Přesouvat tažením
timeline-without = Prvky bez času
timeline-waiting-hint = Bez časového údaje
timeline-unknown = odkazuje na něco neumístěného, nebo na čas, který nelze přečíst

## Saying when an element is
when-clear = Odebrat časový údaj
when-kind = V bodě, nebo v rozpětí
when-point = V bodě
when-span = V rozpětí
when-when = Kdy
when-start = Od
when-end = Do
when-at = V určitém čase
when-after = Po prvku
when-before = Před prvkem
when-between = Mezi dvěma prvky
when-during = Během prvku
when-time = Čas
when-unread = Toto nelze přečíst jako čas.
when-after-what = Po
when-before-what = Před
when-during-what = Během
when-choose = Vybrat prvek…
when-approx = Přibližně
# A margin either side of a written time, drawn fading away both ways from it.
when-margin = Plus minus
when-margin-unread = Toto nelze přečíst jako délku času.
when-hint-dates = Čtou se roky, data, měsíce, století a desetiletí psané anglicky, kde je třeba s BC nebo BCE: May 1453, 5th century BC. Rok zastupuje celý rok.
when-hint-units = Časy jsou počty jednotek časové osy, nastavené u jejích pruhů. „Rok 12“ a „12“ je totéž.
when-bc = př. n. l.
# $month: 1 to 12; $year: as written.
when-month-of = { $year }, měsíc { $month }
# How a placement is said beside the element: "after the quarrel, before the embassy";
# $name is the name of the element it is placed by.
when-said-after-name = po „{ $name }“
when-said-before-name = před „{ $name }“
when-said-during-name = během „{ $name }“
when-said-to = až
when-said-approx = asi

## Fewer words, stage 2 (agent "chrome"): the words of the menus.

when-stamp = Časový údaj…
# The title of the dialog that says when an element is.
when-stamp-title = Časový údaj
timeline-empty-stamp = Nic zatím nemá časový údaj. Zvolte „Časový údaj…“ v nabídce prvku.

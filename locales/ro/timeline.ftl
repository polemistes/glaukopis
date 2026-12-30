# Timelines: when elements are, and a document seen along an axis of time.

timeline-title = Cronologie
timeline-view = Cronologia
timeline-settings = Cronologia
timeline-axis = Axă
timeline-axis-dates = Date
timeline-axis-units = Unități proprii
timeline-dates-hint = Ani, cu BC unde este nevoie, scriși așa cum îi citește programul: 431 BC, c. 480 BCE, May 1453, 1453-05-29, 5th century BC.
timeline-unit = Numele unității
timeline-units-hint = Timpurile sunt numere de unități: Anul 12, Ziua 3, sau doar 12. Pot fi negative.
timeline-lanes = Benzi
timeline-lanes-given = Fiecare copil al elementului afișat este o bandă, până când alegeți altceva. O bandă cuprinde ce este așezat în ramura ei; așezarea ei proprie, dacă are una, este întinderea benzii.
timeline-lanes-chosen = Benzile pe care le-ați ales, în ordinea textului.
timeline-lanes-reset = Din nou fiecare copil al elementului afișat
timeline-one-lane = O bandă
timeline-each-child = { $count ->
    [one] Copilul lui o bandă
    [few] Fiecare dintre cei { $count } copii o bandă
   *[other] Fiecare dintre cei { $count } de copii o bandă
}
timeline-no-branches = Elementul afișat nu are încă nimic sub el.
timeline-lanes-by-kind = Benzi după etichetă
timeline-lanes-by-kind-hint = Câte o bandă proprie pentru fiecare element cu aceeași etichetă: fiecare personaj, fiecare loc.
timeline-each-of-kind = Fiecare o bandă
timeline-chronology = Adaugă o cronologie la document
timeline-chronology-title = Cronologie
timeline-chronology-when = Când
timeline-chronology-what = Ce
timeline-chronology-made = S-a adăugat o cronologie la document
timeline-elsewhere = Altundeva în document
timeline-elsewhere-chosen = Benzile sunt alese: ce nu stă în niciuna dintre ele stă aici. Apăsați ca să alegeți benzile din nou.
timeline-ordered = În ordine, fără date
timeline-unplaced = { $count ->
    [one] Un element nu s-a putut așeza:
    [few] { $count } elemente nu s-au putut așeza:
   *[other] { $count } de elemente nu s-au putut așeza:
}
timeline-contradiction = nu poate fi acolo unde spune că este
# Dragging what is placed, and placing what is not.
timeline-moving = Mută prin tragere
timeline-without = Elemente fără timp
timeline-waiting-hint = Fără marcaj de timp
timeline-unknown = se referă la ce nu este așezat, sau la un timp care nu se poate citi

## Saying when an element is
when-clear = Scoate marcajul de timp
when-kind = Într-un punct, sau pe o întindere
when-point = Într-un punct
when-span = Pe o întindere
when-when = Când
when-start = De la
when-end = Până la
when-at = La un timp
when-after = După un element
when-before = Înaintea unui element
when-between = Între două elemente
when-during = În timpul unui element
when-time = Timp
when-unread = Aceasta nu se poate citi ca timp.
when-after-what = După
when-before-what = Înainte de
when-during-what = În timpul
when-choose = Alege un element…
when-approx = Aproximativ
# A margin either side of a written time, drawn fading away both ways from it.
when-margin = Plus-minus
when-margin-unread = Aceasta nu se poate citi ca durată.
when-hint-dates = Se citesc ani, date, luni, secole și decenii, scrise ca în engleză, cu BC sau BCE unde este nevoie. Un an înseamnă anul întreg.
when-hint-units = Timpurile sunt numere de unități ale cronologiei, stabilite sub benzile ei. „Anul 12” și „12” sunt același lucru.
when-bc = î.Hr.
# $month: 1 to 12; $year: as written.
when-month-of = { $year }, luna { $month }
# How a placement is said beside the element: "after the quarrel, before the embassy";
# $name is the name of the element it is placed by.
when-said-after-name = după { $name }
when-said-before-name = înainte de { $name }
when-said-during-name = în timp ce are loc { $name }
when-said-to = până la
when-said-approx = c.

## Fewer words, stage 2 (agent "chrome"): the words of the menus.

when-stamp = Marcaj de timp…
# The title of the dialog that says when an element is.
when-stamp-title = Marcaj de timp
timeline-empty-stamp = Nimic nu are încă un marcaj de timp. Alegeți „Marcaj de timp…” din meniul unui element.

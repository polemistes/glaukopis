# Reviewing changes afterwards (ADR 0022): the panel of changes beside the
# text, in English. See locales/README.md.

review-title = Modificări
review-since-last = De la ultima revizuire
review-since-beginning = De când a început istoricul
review-since-session = De când a început { $who }, { $when }
review-since-named = De la „{ $name }”
# When the moment compared with was, under what it is.
review-since-when = De la { $when }
# Mends a review that has gone wrong: what was accepted since the moment
# reviewed from is forgotten, and those changes are shown again.
review-forget-accepted = Uită ce ați acceptat
review-own = Și modificările dumneavoastră
review-show-org = Arată ca Org
review-unit = Revizuiește pe
review-by-sentence = Propoziții
review-by-paragraph = Paragrafe
review-left = { $count ->
    [one] O modificare rămasă
    [few] { $count } modificări rămase
   *[other] { $count } de modificări rămase
}
review-position = { $index } din { $count }
review-working = Se socotesc modificările…
review-failed = Modificările nu s-au putut socoti.
review-nothing = Nu a mai rămas nimic de revizuit
review-nothing-text = Fiecare modificare făcută de ceilalți de atunci a fost acceptată.
review-list = Modificările

## What a change is.

review-kind-changed = Modificat
review-kind-added = Text nou
review-kind-removed = Text șters
review-kind-moved = Mutat
review-kind-divided = Împărțit
review-kind-joined = Unit
review-kind-object = { $what ->
    [figure] Imagine
    [table] Tabel
    [equation] Ecuație
    [citation] Citare
    [math] Formulă
    [footnote] Notă
    [crossref] Trimitere
    [place] Număr
   *[other] Ceva ce nu este text
}
review-kind-put-in = Inserare: { $what }
review-kind-taken-out = Ștergere: { $what }
review-kind-altered = Modificare: { $what }
review-element-added = Element adăugat
review-element-removed = Element șters
review-element-moved = Element mutat
review-element-heading = Tipărit ca titlu
review-element-no-heading = Nu se mai tipărește ca titlu
review-element-printed-usual = Numele se tipărește cum spune documentul
review-element-excluded = Nu se mai tipărește
review-element-included = Se tipărește din nou
review-element-only-in-boxes = De acum numai în casete
review-element-not-only-in-boxes = Nu mai este numai în casete
review-element-other = Element modificat
# One of the numberings of an element, by its name: Numbering “Verse” added.
review-numbering-added = Numerotarea „{ $name }” adăugată
review-numbering-removed = Numerotarea „{ $name }” ștearsă
review-numbering-changed = Numerotarea „{ $name }” modificată
# For an element and what is under it.
review-numbering-off = Numerotarea „{ $name }” oprită
review-numbering-on = Numerotarea „{ $name }” pornită
review-numbering-turned = Numerotarea „{ $name }” începută sau oprită în text
review-numbering-ordered = Numerotări în altă ordine
# Where a change is: the name of the element.
review-in = În „{ $element }”
review-moved-from = Din „{ $element }”
review-untitled = Fără titlu
review-gone-element = Un element care nu mai există
review-was = Cum era
review-is = Cum este
review-nothing-there = Nimic
review-someone = Cineva
review-now-under = Acum sub „{ $element }”
review-was-under = Era sub „{ $element }”

## What is done with a change.

review-accept = Acceptă
review-reject = Respinge
review-later = Mai târziu
review-previous = Modificarea precedentă
review-rejected-elsewhere = Un element șters se readuce din istoric, iar o celulă, cu tabelul ei.
review-versions = Istoricul ei
review-versions-count = { $count ->
    [one] O versiune
    [few] { $count } versiuni
   *[other] { $count } de versiuni
}
review-versions-reading = Se citește istoricul ei…
review-versions-none = Nu s-a întâmplat nimic între cele două capete.
review-versions-failed = Istoricul ei nu s-a putut citi.
review-version-by = { $who }, { $when }
review-accept-up-to = Acceptă până aici
review-use-version = Folosește această versiune

## Without the history.

review-no-history = Istoricul acestui document nu se păstrează
review-no-history-text = Modificările se revizuiesc din istoricul documentului, care spune cine a schimbat ce, și când. Se păstrează din clipa în care este pornit.
review-turn-on = Păstrează istoricul
review-turn-on-elsewhere = Se pornește odată cu istoricul documentului.

# Reviewing changes afterwards (ADR 0022): the panel of changes beside the
# text, in English. See locales/README.md.

review-title = Modifiche
review-since-last = Dall'ultima revisione
review-since-beginning = Dall'inizio della cronologia
review-since-session = Da quando { $who } ha cominciato, { $when }
review-since-named = Da «{ $name }»
# When the moment compared with was, under what it is.
review-since-when = Da { $when }
# Mends a review that has gone wrong: what was accepted since the moment
# reviewed from is forgotten, and those changes are shown again.
review-forget-accepted = Dimentica ciò che hai accettato
review-own = Anche le tue modifiche
review-show-org = Mostra come Org
review-unit = Rivedi per
review-by-sentence = Frase
review-by-paragraph = Paragrafo
review-left = { $count ->
    [one] Una modifica rimasta
    [many] { $count } modifiche rimaste
   *[other] { $count } modifiche rimaste
}
review-position = { $index } di { $count }
review-working = Calcolo delle modifiche…
review-failed = Le modifiche non si sono potute calcolare.
review-nothing = Nulla più da rivedere
review-nothing-text = Ogni modifica che gli altri hanno fatto da allora è stata accettata.
review-list = Le modifiche

## What a change is.

review-kind-changed = Modificato
review-kind-added = Testo nuovo
review-kind-removed = Testo eliminato
review-kind-moved = Spostato
review-kind-divided = Diviso
review-kind-joined = Unito
review-kind-object = { $what ->
    [figure] Immagine
    [table] Tabella
    [equation] Equazione
    [citation] Citazione
    [math] Formula
    [footnote] Nota
    [crossref] Rimando
    [place] Numero
   *[other] Qualcosa che non è testo
}
review-kind-put-in = Inserito: { $what }
review-kind-taken-out = Tolto: { $what }
review-kind-altered = Modificato: { $what }
review-element-added = Elemento aggiunto
review-element-removed = Elemento eliminato
review-element-moved = Elemento spostato
review-element-heading = Stampato come titolo
review-element-no-heading = Non più stampato come titolo
review-element-printed-usual = Nome stampato come dice il documento
review-element-excluded = Non più stampato
review-element-included = Di nuovo stampato
review-element-only-in-boxes = D'ora in poi solo nelle cornici
review-element-not-only-in-boxes = Non più solo nelle cornici
review-element-other = Elemento modificato
# One of the numberings of an element, by its name: Numbering “Verse” added.
review-numbering-added = Numerazione «{ $name }» aggiunta
review-numbering-removed = Numerazione «{ $name }» eliminata
review-numbering-changed = Numerazione «{ $name }» modificata
# For an element and what is under it.
review-numbering-off = Numerazione «{ $name }» spenta
review-numbering-on = Numerazione «{ $name }» accesa
review-numbering-turned = Numerazione «{ $name }» cominciata o fermata nel testo
review-numbering-ordered = Numerazioni in un altro ordine
# Where a change is: the name of the element.
review-in = In «{ $element }»
review-moved-from = Da «{ $element }»
review-untitled = Senza titolo
review-gone-element = Un elemento che non c'è più
review-was = Com'era
review-is = Com'è
review-nothing-there = Nulla
review-someone = Qualcuno
review-now-under = Ora sotto «{ $element }»
review-was-under = Era sotto «{ $element }»

## What is done with a change.

review-accept = Accetta
review-reject = Rifiuta
review-later = Più tardi
review-previous = Modifica precedente
review-rejected-elsewhere = Un elemento eliminato si riporta indietro dalla cronologia, e una cella con la sua tabella.
review-versions = La sua cronologia
review-versions-count = { $count ->
    [one] Una versione
    [many] { $count } versioni
   *[other] { $count } versioni
}
review-versions-reading = Lettura della sua cronologia…
review-versions-none = Tra i due estremi non è successo nulla.
review-versions-failed = La sua cronologia non si è potuta leggere.
review-version-by = { $who }, { $when }
review-accept-up-to = Accetta fin qui
review-use-version = Usa questa versione

## Without the history.

review-no-history = La cronologia di questo documento non è tenuta
review-no-history-text = Le modifiche si rivedono dalla cronologia del documento, che dice chi ha cambiato che cosa, e quando. È tenuta dal momento in cui si accende.
review-turn-on = Tieni la cronologia
review-turn-on-elsewhere = Si accende con la cronologia del documento.

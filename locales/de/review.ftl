# Reviewing changes afterwards (ADR 0022): the panel of changes beside the
# text, in English. See locales/README.md.

review-title = Änderungen
review-since-last = Seit Ihrer letzten Durchsicht
review-since-beginning = Seit der Verlauf begann
review-since-session = Seit { $who } begann, { $when }
review-since-named = Seit „{ $name }“
# When the moment compared with was, under what it is.
review-since-when = Ab { $when }
# Mends a review that has gone wrong: what was accepted since the moment
# reviewed from is forgotten, and those changes are shown again.
review-forget-accepted = Vergessen, was Sie angenommen haben
review-own = Auch Ihre eigenen Änderungen
review-show-org = Als Org zeigen
review-unit = Durchsehen nach
review-by-sentence = Satz
review-by-paragraph = Absatz
review-left = { $count ->
    [one] Eine Änderung übrig
   *[other] { $count } Änderungen übrig
}
review-position = { $index } von { $count }
review-working = Die Änderungen werden ermittelt…
review-failed = Die Änderungen konnten nicht ermittelt werden.
review-nothing = Nichts mehr durchzusehen
review-nothing-text = Jede Änderung, die die anderen seither gemacht haben, ist angenommen.
review-list = Die Änderungen

## What a change is.

review-kind-changed = Geändert
review-kind-added = Neuer Text
review-kind-removed = Gelöschter Text
review-kind-moved = Verschoben
review-kind-divided = Aufgeteilt
review-kind-joined = Zusammengeführt
review-kind-object = { $what ->
    [figure] Bild
    [table] Tabelle
    [equation] Gleichung
    [citation] Zitation
    [math] Formel
    [footnote] Anmerkung
    [crossref] Verweis
    [place] Nummer
   *[other] Etwas, das kein Text ist
}
review-kind-put-in = { $what } eingefügt
review-kind-taken-out = { $what } herausgenommen
review-kind-altered = { $what } geändert
review-element-added = Element hinzugefügt
review-element-removed = Element gelöscht
review-element-moved = Element verschoben
review-element-heading = Als Überschrift gedruckt
review-element-no-heading = Nicht mehr als Überschrift gedruckt
review-element-printed-usual = Name gedruckt, wie das Dokument es sagt
review-element-excluded = Nicht mehr gedruckt
review-element-included = Wieder gedruckt
review-element-only-in-boxes = Von nun an nur in Rahmen
review-element-not-only-in-boxes = Nicht mehr nur in Rahmen
review-element-other = Element geändert
# One of the numberings of an element, by its name: Numbering “Verse” added.
review-numbering-added = Nummerierung „{ $name }“ hinzugefügt
review-numbering-removed = Nummerierung „{ $name }“ gelöscht
review-numbering-changed = Nummerierung „{ $name }“ geändert
# For an element and what is under it.
review-numbering-off = Nummerierung „{ $name }“ ausgeschaltet
review-numbering-on = Nummerierung „{ $name }“ eingeschaltet
review-numbering-turned = Nummerierung „{ $name }“ im Text begonnen oder beendet
review-numbering-ordered = Nummerierungen in anderer Reihenfolge
# Where a change is: the name of the element.
review-in = In „{ $element }“
review-moved-from = Aus „{ $element }“
review-untitled = Ohne Titel
review-gone-element = Ein Element, das nicht mehr da ist
review-was = Wie es war
review-is = Wie es ist
review-nothing-there = Nichts
review-someone = Jemand
review-now-under = Jetzt unter „{ $element }“
review-was-under = War unter „{ $element }“

## What is done with a change.

review-accept = Annehmen
review-reject = Verwerfen
review-later = Später
review-previous = Vorige Änderung
review-rejected-elsewhere = Ein gelöschtes Element wird aus dem Verlauf zurückgeholt, eine Zelle mit ihrer Tabelle.
review-versions = Verlauf dieser Änderung
review-versions-count = { $count ->
    [one] Eine Fassung
   *[other] { $count } Fassungen
}
review-versions-reading = Der Verlauf dieser Änderung wird gelesen…
review-versions-none = Zwischen den beiden Enden ist nichts geschehen.
review-versions-failed = Der Verlauf dieser Änderung konnte nicht gelesen werden.
review-version-by = { $who }, { $when }
review-accept-up-to = Bis hierher annehmen
review-use-version = Diese Fassung nehmen

## Without the history.

review-no-history = Der Verlauf dieses Dokuments wird nicht geführt
review-no-history-text = Änderungen werden aus dem Verlauf des Dokuments durchgesehen, der sagt, wer was geändert hat und wann. Er wird geführt von dem Augenblick an, in dem er eingeschaltet wird.
review-turn-on = Verlauf führen
review-turn-on-elsewhere = Eingeschaltet wird er beim Verlauf des Dokuments.

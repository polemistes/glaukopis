# The full history of a document, in English.
# See locales/README.md.

history-title = Historie
history-between = Mezi dokumentem a historií
history-settings = Nastavení historie
history-failed = Historii nelze přečíst.
history-reading = Čte se historie…

## When it is not kept

history-off = Historie tohoto dokumentu se nevede.
history-on-word = Každá změna se uchovává
history-off-word = Nevede se
history-off-about = Dokud se vede, uchovává se každá změna s tím, kdo ji udělal a kdy: na dokument se lze podívat, jak v kterékoli chvíli vypadal, a vrátit ho zpět. Zabírá místo a ve sdíleném dokumentu ukazuje ostatním, kdo co napsal a kdy.
history-turn-on = Vést historii

## The moments

# Someone whose name the history does not know.
history-someone = Někdo
history-began = Historie začíná
# The time a session began and ended.
history-span = { $from } – { $to }
# Older history that was merged, so that moments within it are gone.
history-merged = uchováno hruběji
history-added = { $count ->
    [one] +1 znak
    [few] +{ $count } znaky
   *[other] +{ $count } znaků
}
history-removed = { $count ->
    [one] −1 znak
    [few] −{ $count } znaky
   *[other] −{ $count } znaků
}

## The document as it was

history-back = Zpět do přítomnosti
history-as-it-was = Jak byla { $when }
history-marked = Co se od předchozí chvíle změnilo, je označeno barvou toho, kdo to změnil.
history-map-not-there = Tento prvek tehdy ještě nebyl.
history-added-by = Přidal(a) { $name }
history-removed-by = Odstranil(a) { $name }
history-changed-by = Změnil(a) { $name }
# A cross-reference to a figure, a table or a part, where it is not known what it said.
history-pointer = křížový odkaz
# What was said by hand of a number along the text, after the number that was typed, if one was: 312, not shown.
history-number-counted = číslováno
history-number-not-counted = nečíslováno
history-number-shown = zobrazeno
history-number-not-shown = nezobrazeno
history-number-again = začíná znovu
history-number-not-again = pokračuje
history-number-joined = součást předchozího
history-number-position = { $position ->
    [left] levý okraj
    [right] pravý okraj
    [inner] vnitřní okraj
    [outer] vnější okraj
    [text] v textu
   *[above] nad
}
history-name-moment = Pojmenovat tuto chvíli
history-name-placeholder = Název
history-named = Chvíle se jmenuje „{ $name }“.
history-bring-back-element = Vrátit tento prvek, jak byl
history-bring-back-map = Vrátit vše zobrazené do tehdejší podoby
history-brought-back = Vráceno, jak bylo. Zpět to vezme zpátky.
history-bring-back-failed = Nelze to vrátit.
history-open-copy = Otevřít jako samostatný dokument
history-copy-name = { $name }, jak byl { $day }
history-copy-failed = Dokument nelze vytvořit.

## Archives

history-open-archive = Otevřít archiv…
history-archive-kind = Historie Glaukopis
history-archive-unread = Archiv nelze přečíst.
history-archive-of = Archiv: { $name }
history-archive-close = Zavřít

## Settings

history-keep = Vést historii
history-room = Historie zabírá { $size }.
history-turn-off-title = Přestat vést historii?
history-turn-off-message = Co bylo uchováno, se smaže. Dokument sám zůstane, jak je.
history-turn-off-shared = Co bylo uchováno, se smaže, zde i na počítačích těch, s nimiž je dokument sdílen. Dokument sám zůstane, jak je.
history-turn-off = Smazat historii
history-finely = Starší historie
history-finely-about = Starší změny se slučují, aby zabíraly méně místa a četly se rychleji; chvíle uvnitř nich pak už nelze rozlišit. Pojmenované chvíle a ty, s nimiž srovnávají revize, zůstávají.
history-hourly = Každou hodinu sloučit v jednu po
history-weeks = { $count ->
    [one] týdnu
    [few] týdnech
   *[other] týdnech
}
history-daily = Každý den sloučit v jeden po
history-months = { $count ->
    [one] měsíci
    [few] měsících
   *[other] měsících
}
history-before = Dřívější historie
history-before-choose = Zvolte chvíli v historii, abyste archivovali nebo smazali, co bylo před ní.
history-before-about = Historii před { $when } lze archivovat do souboru, k pozdějšímu nahlédnutí, nebo smazat.
history-archive = Archivovat…
history-delete = Smazat
history-archive-title = Archivovat historii před { $when }?
history-delete-title = Smazat historii před { $when }?
history-cut-message = Co zůstane, bude začínat tehdejší podobou dokumentu.
history-cut-kept = { $count ->
    [one] Před ní je pojmenovaná nebo revidovaná chvíle, na niž se zde už nebude možné podívat.
    [few] Před ní jsou { $count } pojmenované nebo revidované chvíle, na něž se zde už nebude možné podívat.
   *[other] Před ní je { $count } pojmenovaných nebo revidovaných chvil, na něž se zde už nebude možné podívat.
}
history-cut-not-here = Historii před touto chvílí nelze vyjmout.
history-cut-failed = Historii nelze vyjmout.
history-archive-until = do { $when }
history-archived = Historie před { $when } je archivována.
history-deleted = Historie před { $when } je smazána.

## The text as Org: as it was and as it is, as a difference of two Org texts

history-show-org = Zobrazit jako Org
history-org-about = Text prvku v zobrazení a všeho pod ním, jako Org: jak byl tehdy a jak je teď. Odebrané řádky jsou označeny −, vložené + a ve změněném řádku jsou označena slova, která se změnila.
history-org-same = Text je teď takový, jaký byl tehdy.

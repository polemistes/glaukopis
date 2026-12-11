# Sjekklisten til et dokument (ADR 0038): det malen krever og treet sier,
# som merknader i dokumentvinduet.

checklist-words = { $count ->
    [one] { $count } ord; dokumenttypen tillater { $limit }.
   *[other] { $count } ord; dokumenttypen tillater { $limit }.
}
checklist-abstract-words = { $count ->
    [one] Sammendraget har { $count } ord; dokumenttypen tillater { $limit }.
   *[other] Sammendraget har { $count } ord; dokumenttypen tillater { $limit }.
}
checklist-keywords = { $count ->
    [one] { $count } nøkkelord; dokumenttypen tillater { $limit }.
   *[other] { $count } nøkkelord; dokumenttypen tillater { $limit }.
}
checklist-doubled = { $count ->
    [one] Ett element til som er delen «{ $kind }», står ved siden av det første; bare det første skrives ut.
   *[other] { $count } elementer til som er delen «{ $kind }», står ved siden av det første; bare det første skrives ut.
}
checklist-unplaced = { $count ->
    [one] Dokumenttypen lager ikke noe omslag: ett element som er en del av omslaget, skrives ikke ut.
   *[other] Dokumenttypen lager ikke noe omslag: { $count } elementer som er deler av omslaget, skrives ikke ut.
}

## Fewer words, stage 4: what the type and the layout ask of the front page and of quotations.

checklist-anonymous = Dokumenttypen ber om et anonymt dokument; tittelblokken nevner bidragsyterne. Slå på Anonymiser tittelblokken under Tittelblokk, blant Deler i Utseende.
checklist-long-quotation = { $by ->
    [lines] «{ $element }» har et sitat på { $words } ord i teksten, omtrent { $lines ->
        [one] { $lines } linje
       *[other] { $lines } linjer
    }; Utseende setter sitater for seg fra { $limit } linjer.
   *[words] «{ $element }» har et sitat på { $words } ord i teksten, omtrent { $lines ->
        [one] { $lines } linje
       *[other] { $lines } linjer
    }; Utseende setter sitater for seg fra { $limit } ord.
}

## Treets rekkefølge: det som sies om delene, og aldri rettes.

checklist-no-bibliography = Det vises til verk, og dokumentet har ingen litteraturliste. Legg til en under Deler i Utseende.
checklist-order = Dokumenttypen har disse delene i denne rekkefølgen: { $parts }.

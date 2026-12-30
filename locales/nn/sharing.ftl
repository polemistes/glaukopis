# Sharing a document through a server, and joining one that is shared.

## Before the document is shared

sharing-share-title = Del dette dokumentet
sharing-lead = Andre kan då arbeide med dokumentet saman med deg, samtidig, gjennom ein tenar. Det blir liggjande på datamaskina di òg, og kan arbeidast med utan tenaren.
sharing-server = Tenar
sharing-unreachable = Tenaren kunne ikkje nåast.
sharing-unencrypted = Det som blir sendt til denne tenaren, blir ikkje kryptert undervegs. Bruk den på eit nettverk du stolar på.
sharing-password = Passordet til tenaren
sharing-password-hint = Blir kravd av dei som deler dokument gjennom den. Dei du inviterer, treng ikkje noko.
sharing-your-name = Namnet ditt
sharing-your-name-hint = Blir vist for dei du deler dokumentet med.
sharing-share = Del
sharing-sharing = Deler …
sharing-share-failed = Dokumentet kunne ikkje delast.

## While it is shared

sharing-shared-title = Delt dokument
# Under the title: the server the document is shared through.
sharing-through = Gjennom { $server }
sharing-connected = Tilkopla. Det som blir skrive, kjem til dei andre med ein gong.
sharing-connecting = Koplar til …
sharing-offline = Tenaren kan ikkje nåast. Det du skriv, blir teke vare på her og sendt med når det lèt seg gjere.
sharing-too-large = Tenaren tek ikkje imot dei siste endringane: med dei ville dokumentet bli større enn den tek vare på. Dei blir tekne vare på her. Den som driv tenaren, kan la dokument bli større.
# Said in the sharing window, and once in a dialog when it is found, where someone else has written in a shared document with a later version of Glaukopis than this one, in a form of the texts this one does not know. "Then" is when Glaukopis has been updated.
sharing-later = Det er skrive i dette dokumentet med ein nyare versjon av Glaukopis. Oppdater Glaukopis for å arbeide i det saman med dei andre. Det du skriv, blir teke vare på her og sendt med då.
# The title of the dialog that says sharing-later.
sharing-later-title = Skrive i med ein nyare versjon
# Whether the sources of the elements, what is known of them and what the pictures say of themselves go to the others (record 0148).
sharing-whence = Ta med kjelder og metadata
sharing-whence-on-title = Ta med kjelder og metadata?
sharing-whence-on = Dei andre vil sjå kvar kvart element kom frå og kva som er kjent om det.
sharing-whence-on-confirm = Ta med
sharing-whence-off-title = Utelate kjelder og metadata?
sharing-whence-off = Det blir teke ut av dokumentet og ligg att på denne datamaskina. Det dei andre har fått, blir ikkje teke tilbake.
sharing-whence-off-confirm = Utelat

## Invitations

sharing-invite = Inviter
sharing-code-label = Invitasjonskode
sharing-copy = Kopier invitasjonen
sharing-copied-button = Kopiert
# "join" is the name of the button that joins a shared document, in italics;
# "expires" says for whom and how long the code is good: sharing-for-one and those below it.
sharing-invite-hint = Send den til den du inviterer, som vel { $join } og skriv inn tenaren og koden. Den gjeld { $expires }.
sharing-make-code = Lag ein invitasjonskode
sharing-make-another = Lag ein kode til
sharing-options = Val
sharing-fewer-options = Færre val
sharing-for = For
sharing-one-person = Éin person
sharing-several-people = Fleire personar
sharing-good-for = Gjeld i
sharing-a-day = Éin dag
sharing-a-week = Éi veke
sharing-a-month = Éin månad
sharing-until-withdrawn = Til den blir trekt tilbake
sharing-withdraw = Trekk tilbake
# What is said of a code that was made before, in a list with a dot between:
# "made yesterday · for one person · 6 days left · used once". $when: as `ago` writes it.
sharing-made = laga { $when }
sharing-codes-once = Ein kode blir vist éin gong, når den blir laga: tenaren tek ikkje vare på meir av den enn den treng for å kjenne den att. For å sende ein igjen, lag ein ny.
sharing-for-several = for fleire
sharing-for-one = for éin person
sharing-for-more = for { $count } til
sharing-hours-left = { $count } t att
sharing-days-left = { $count ->
    [one] { $count } dag att
   *[other] { $count } dagar att
}
sharing-used = { $count ->
    [one] brukt éin gong
   *[other] brukt { $count } gonger
}
# The invitation that is copied, to be sent to the one invited: three lines,
# of which this is the first. "join" is the name of the button that joins a shared document.
sharing-invitation = Bli med i «{ $project }» i Glaukopis: vel «{ $join }», og skriv inn
sharing-invitation-server = Tenar: { $server }
sharing-invitation-code = Kode: { $code }
sharing-copied = Invitasjonen vart kopiert
sharing-copied-detail = Lim den inn i ei melding til den du inviterer.
sharing-invite-failed = Invitasjonen kunne ikkje lagast
sharing-copy-failed = Invitasjonen kunne ikkje kopierast
sharing-withdraw-failed = Invitasjonen kunne ikkje trekkjast tilbake

## Who has the document

sharing-who = Deltakarar
sharing-list-unreachable = Lista er på tenaren, som ikkje kan nåast.
# The owner, when it is not you; only the first letter is shown, in a circle.
sharing-owner = Eigar
sharing-the-owner = Eigar
sharing-you = { $name } (deg)
sharing-here = Her no
sharing-not-here = Ikkje her no
# "ago" is how long ago it was: "3 hours ago", "yesterday".
sharing-last-here = Sist her { $ago }
sharing-remove-member = Fjern { $name }
sharing-none-joined = Ingen har blitt med enno.
sharing-remove-title = Fjerne { $name }?
sharing-remove-message = { $name } held på dokumentet slik det er no, og får ikkje lenger det som blir skrive etter dette.
sharing-remove-failed = { $name } kunne ikkje fjernast
# What the others see you called, when you have not given a name.
sharing-name-owner = Eigaren
sharing-name-member = Ein medarbeidar
# The others who have the document open, shown by their initials.
sharing-present = Her no: { $names }
sharing-is-here = { $name } er her

## Ending the sharing

sharing-stop = Slutt å dele
sharing-stop-title = Slutte å dele dette dokumentet?
sharing-stop-message = Dokumentet blir teke av tenaren. Du og alle du har delt det med, held på det slik det er no, kvar for seg.
sharing-stopped = Dokumentet er ikkje lenger delt
sharing-leave = Forlat
sharing-leave-project = Forlat dokumentet
sharing-leave-title = Forlate dette dokumentet?
sharing-leave-message = Du held på dokumentet slik det er no. Du får ikkje lenger det dei andre skriv, og dei får ikkje det du skriv.
sharing-left = Du har forlate dokumentet
sharing-untold-title = Tenaren kunne ikkje få beskjed
# "error" is what went wrong, as it was told.
sharing-untold-message = Du kan likevel avslutte delinga på denne datamaskina; dokumentet blir då liggjande på tenaren til den kan få beskjed. { $error }
sharing-end-here = Avslutt her
sharing-keep = Hald fram med å dele
sharing-end-failed = Delinga kunne ikkje avsluttast

## Joining a shared document

sharing-join-title = Bli med i eit delt dokument
sharing-join-about = Med tenaren og koden du har fått
sharing-code = Kode
sharing-your-name-join-hint = Blir vist for dei andre i dokumentet.
sharing-join = Bli med
sharing-joining = Blir med …
sharing-failed = Det gjekk ikkje.

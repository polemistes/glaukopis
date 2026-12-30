# Sharing a document through a server, and joining one that is shared.

## Before the document is shared

sharing-share-title = Del dette dokumentet
sharing-lead = Andre kan da arbeide med dokumentet sammen med deg, samtidig, via en server. Det blir liggende på datamaskinen din også, og kan arbeides med uten serveren.
sharing-server = Server
sharing-unreachable = Serveren kunne ikke nås.
sharing-unencrypted = Det som sendes til denne serveren, krypteres ikke underveis. Bruk den på et nettverk du stoler på.
sharing-password = Passordet til serveren
sharing-password-hint = Kreves av dem som deler dokumenter via den. De du inviterer, trenger ikke noe.
sharing-your-name = Navnet ditt
sharing-your-name-hint = Vises for dem du deler dokumentet med.
sharing-share = Del
sharing-sharing = Deler …
sharing-share-failed = Dokumentet kunne ikke deles.

## While it is shared

sharing-shared-title = Delt dokument
# Under the title: the server the document is shared through.
sharing-through = Via { $server }
sharing-connected = Tilkoblet. Det som skrives, kommer til de andre med en gang.
sharing-connecting = Kobler til …
sharing-offline = Serveren kan ikke nås. Det du skriver, tas vare på her og sendes med når det lar seg gjøre.
sharing-too-large = Serveren tar ikke imot de siste endringene: med dem ville dokumentet bli større enn den tar vare på. De tas vare på her. Den som driver serveren, kan la dokumenter bli større.
# Said in the sharing window, and once in a dialog when it is found, where someone else has written in a shared document with a later version of Glaukopis than this one, in a form of the texts this one does not know. "Then" is when Glaukopis has been updated.
sharing-later = Det er skrevet i dette dokumentet med en nyere versjon av Glaukopis. Oppdater Glaukopis for å arbeide i det sammen med de andre. Det du skriver, tas vare på her og sendes med da.
# The title of the dialog that says sharing-later.
sharing-later-title = Skrevet i med en nyere versjon
# Whether the sources of the elements, what is known of them and what the pictures say of themselves go to the others (record 0148).
sharing-whence = Ta med kilder og metadata
sharing-whence-on-title = Ta med kilder og metadata?
sharing-whence-on = De andre vil se hvor hvert element kom fra og hva som er kjent om det.
sharing-whence-on-confirm = Ta med
sharing-whence-off-title = Utelat kilder og metadata?
sharing-whence-off = Det tas ut av dokumentet og beholdes på denne datamaskinen. Det de andre har fått, tas ikke tilbake.
sharing-whence-off-confirm = Utelat

## Invitations

sharing-invite = Inviter
sharing-code-label = Invitasjonskode
sharing-copy = Kopier invitasjonen
sharing-copied-button = Kopiert
# "join" is the name of the button that joins a shared document, in italics;
# "expires" says for whom and how long the code is good: sharing-for-one and those below it.
sharing-invite-hint = Send den til den du inviterer, som velger { $join } og skriver inn serveren og koden. Den gjelder { $expires }.
sharing-make-code = Lag en invitasjonskode
sharing-make-another = Lag en kode til
sharing-options = Valg
sharing-fewer-options = Færre valg
sharing-for = For
sharing-one-person = Én person
sharing-several-people = Flere personer
sharing-good-for = Gjelder i
sharing-a-day = Én dag
sharing-a-week = Én uke
sharing-a-month = Én måned
sharing-until-withdrawn = Til den trekkes tilbake
sharing-withdraw = Trekk tilbake
# What is said of a code that was made before, in a list with a dot between:
# "made yesterday · for one person · 6 days left · used once". $when: as `ago` writes it.
sharing-made = laget { $when }
sharing-codes-once = En kode vises én gang, når den lages: serveren tar ikke vare på mer av den enn den trenger for å kjenne den igjen. For å sende en igjen, lag en ny.
sharing-for-several = for flere
sharing-for-one = for én person
sharing-for-more = for { $count } til
sharing-hours-left = { $count } t igjen
sharing-days-left = { $count ->
    [one] { $count } dag igjen
   *[other] { $count } dager igjen
}
sharing-used = { $count ->
    [one] brukt én gang
   *[other] brukt { $count } ganger
}
# The invitation that is copied, to be sent to the one invited: three lines,
# of which this is the first. "join" is the name of the button that joins a shared document.
sharing-invitation = Bli med i «{ $project }» i Glaukopis: velg «{ $join }», og skriv inn
sharing-invitation-server = Server: { $server }
sharing-invitation-code = Kode: { $code }
sharing-copied = Invitasjonen ble kopiert
sharing-copied-detail = Lim den inn i en melding til den du inviterer.
sharing-invite-failed = Invitasjonen kunne ikke lages
sharing-copy-failed = Invitasjonen kunne ikke kopieres
sharing-withdraw-failed = Invitasjonen kunne ikke trekkes tilbake

## Who has the document

sharing-who = Medlemmer
sharing-list-unreachable = Listen er på serveren, som ikke kan nås.
# The owner, when it is not you; only the first letter is shown, in a circle.
sharing-owner = Eier
sharing-the-owner = Eier
sharing-you = { $name } (deg)
sharing-here = Her nå
sharing-not-here = Ikke her nå
# "ago" is how long ago it was: "3 hours ago", "yesterday".
sharing-last-here = Sist her { $ago }
sharing-remove-member = Fjern { $name }
sharing-none-joined = Ingen har blitt med ennå.
sharing-remove-title = Fjerne { $name }?
sharing-remove-message = { $name } beholder dokumentet slik det er nå, og får ikke lenger det som skrives etter dette.
sharing-remove-failed = { $name } kunne ikke fjernes
# What the others see you called, when you have not given a name.
sharing-name-owner = Eieren
sharing-name-member = En medarbeider
# The others who have the document open, shown by their initials.
sharing-present = Her nå: { $names }
sharing-is-here = { $name } er her

## Ending the sharing

sharing-stop = Slutt å dele
sharing-stop-title = Slutte å dele dette dokumentet?
sharing-stop-message = Dokumentet tas av serveren. Du og alle du har delt det med, beholder det slik det er nå, hver for seg.
sharing-stopped = Dokumentet er ikke lenger delt
sharing-leave = Forlat
sharing-leave-project = Forlat dokumentet
sharing-leave-title = Forlate dette dokumentet?
sharing-leave-message = Du beholder dokumentet slik det er nå. Du får ikke lenger det de andre skriver, og de får ikke det du skriver.
sharing-left = Du har forlatt dokumentet
sharing-untold-title = Serveren kunne ikke få beskjed
# "error" is what went wrong, as it was told.
sharing-untold-message = { $error } Du kan likevel avslutte delingen på denne datamaskinen; dokumentet blir da liggende på serveren til den kan få beskjed.
sharing-end-here = Avslutt her
sharing-keep = Fortsett å dele
sharing-end-failed = Delingen kunne ikke avsluttes

## Joining a shared document

sharing-join-title = Bli med i et delt dokument
sharing-join-about = Med serveren og koden du har fått
sharing-code = Kode
sharing-your-name-join-hint = Vises for de andre i dokumentet.
sharing-join = Bli med
sharing-joining = Blir med …
sharing-failed = Det gikk ikke.

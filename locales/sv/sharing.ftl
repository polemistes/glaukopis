# Sharing a document through a server, and joining one that is shared.

## Before the document is shared

sharing-share-title = Dela det här dokumentet
sharing-lead = Andra kan då arbeta med dokumentet tillsammans med dig, samtidigt, genom en server. Det finns kvar på din dator också, och kan arbetas med utan servern.
sharing-server = Server
sharing-unreachable = Servern kunde inte nås.
sharing-unencrypted = Det som skickas till den här servern krypteras inte på vägen. Använd den på ett nätverk du litar på.
sharing-password = Serverns lösenord
sharing-password-hint = Begärs av dem som delar dokument genom den. De du bjuder in behöver inget.
sharing-your-name = Ditt namn
sharing-your-name-hint = Visas för dem du delar dokumentet med.
sharing-share = Dela
sharing-sharing = Delar…
sharing-share-failed = Dokumentet kunde inte delas.

## While it is shared

sharing-shared-title = Delat dokument
# Under the title: the server the document is shared through.
sharing-through = Genom { $server }
sharing-connected = Ansluten. Det som skrivs finns hos de andra genast.
sharing-connecting = Ansluter…
sharing-offline = Servern kan inte nås. Det du skriver sparas här, och tas med när det går.
sharing-too-large = Servern tar inte emot de senaste ändringarna: med dem skulle dokumentet bli större än vad den rymmer. De sparas här. Den som driver servern kan låta dokumenten vara större.
# Said in the sharing window, and once in a dialog when it is found, where someone else has written in a shared document with a later version of Glaukopis than this one, in a form of the texts this one does not know. "Then" is when Glaukopis has been updated.
sharing-later = Någon har skrivit i det här dokumentet med en senare version av Glaukopis. Uppdatera Glaukopis för att arbeta i det tillsammans med de andra. Det du skriver sparas här och tas med när du har uppdaterat.
# The title of the dialog that says sharing-later.
sharing-later-title = Skrivet i med en senare version
# Whether the sources of the elements, what is known of them and what the pictures say of themselves go to the others (record 0148).
sharing-whence = Ta med källor och metadata
sharing-whence-on-title = Ta med källor och metadata?
sharing-whence-on = De andra kommer att se varifrån varje element kom och vad som är känt om det.
sharing-whence-on-confirm = Ta med
sharing-whence-off-title = Utelämna källor och metadata?
sharing-whence-off = Det tas ut ur dokumentet och sparas på den här datorn. Det som de andra har fått tas inte tillbaka.
sharing-whence-off-confirm = Lämna utanför

## Invitations

sharing-invite = Bjud in
sharing-code-label = Inbjudningskod
sharing-copy = Kopiera inbjudan
sharing-copied-button = Kopierad
# "join" is the name of the button that joins a shared document, in italics;
# "expires" says for whom and how long the code is good: sharing-for-one and those below it.
sharing-invite-hint = Skicka den till den du bjuder in, som väljer { $join } och skriver in servern och koden. Den är { $expires }.
sharing-make-code = Skapa en inbjudningskod
sharing-make-another = Skapa en kod till
sharing-options = Alternativ
sharing-fewer-options = Färre alternativ
sharing-for = För
sharing-one-person = En person
sharing-several-people = Flera personer
sharing-good-for = Gäller
sharing-a-day = En dag
sharing-a-week = En vecka
sharing-a-month = En månad
sharing-until-withdrawn = Tills den återkallas
sharing-withdraw = Återkalla
# What is said of a code that was made before, in a list with a dot between:
# "made yesterday · for one person · 6 days left · used once". $when: as `ago` writes it.
sharing-made = gjord { $when }
sharing-codes-once = En kod visas en gång, när den görs: servern sparar inte mer av den än den behöver för att känna igen den. För att skicka en igen, gör en ny.
sharing-for-several = för flera
sharing-for-one = för en person
sharing-for-more = för { $count } till
sharing-hours-left = { $count } tim kvar
sharing-days-left = { $count ->
    [one] { $count } dag kvar
   *[other] { $count } dagar kvar
}
sharing-used = { $count ->
    [one] använd en gång
   *[other] använd { $count } gånger
}
# The invitation that is copied, to be sent to the one invited: three lines,
# of which this is the first. "join" is the name of the button that joins a shared document.
sharing-invitation = Gå med i ”{ $project }” i Glaukopis: välj ”{ $join }” och skriv in
sharing-invitation-server = Server: { $server }
sharing-invitation-code = Kod: { $code }
sharing-copied = Inbjudan kopierades
sharing-copied-detail = Klistra in den i ett meddelande till den du bjuder in.
sharing-invite-failed = Inbjudan kunde inte skapas
sharing-copy-failed = Inbjudan kunde inte kopieras
sharing-withdraw-failed = Inbjudan kunde inte återkallas

## Who has the document

sharing-who = Medlemmar
sharing-list-unreachable = Listan finns hos servern, som inte kan nås.
# The owner, when it is not you; only the first letter is shown, in a circle.
sharing-owner = Ägare
sharing-the-owner = Ägare
sharing-you = { $name } (du)
sharing-here = Här nu
sharing-not-here = Inte här nu
# "ago" is how long ago it was: "3 hours ago", "yesterday".
sharing-last-here = Senast här { $ago }
sharing-remove-member = Ta bort { $name }
sharing-none-joined = Ingen har gått med än.
sharing-remove-title = Ta bort { $name }?
sharing-remove-message = { $name } behåller dokumentet som det är nu, och får inte längre det som skrivs efter detta.
sharing-remove-failed = { $name } kunde inte tas bort
# What the others see you called, when you have not given a name.
sharing-name-owner = Ägaren
sharing-name-member = En medarbetare
# The others who have the document open, shown by their initials.
sharing-present = Här nu: { $names }
sharing-is-here = { $name } är här

## Ending the sharing

sharing-stop = Sluta dela
sharing-stop-title = Sluta dela det här dokumentet?
sharing-stop-message = Dokumentet tas bort från servern. Du och alla du har delat det med behåller det som det är nu, var och en för sig.
sharing-stopped = Dokumentet delas inte längre
sharing-leave = Lämna
sharing-leave-project = Lämna dokumentet
sharing-leave-title = Lämna det här dokumentet?
sharing-leave-message = Du behåller dokumentet som det är nu. Du får inte längre det de andra skriver, och de inte det du skriver.
sharing-left = Du har lämnat dokumentet
sharing-untold-title = Servern kunde inte underrättas
# "error" is what went wrong, as it was told.
sharing-untold-message = Du kan ändå avsluta delningen på den här datorn; dokumentet blir då kvar på servern tills den kan underrättas. { $error }
sharing-end-here = Avsluta här
sharing-keep = Fortsätt dela
sharing-end-failed = Delningen kunde inte avslutas

## Joining a shared document

sharing-join-title = Gå med i ett delat dokument
sharing-join-about = Med servern och koden du fick
sharing-code = Kod
sharing-your-name-join-hint = Visas för de andra i dokumentet.
sharing-join = Gå med
sharing-joining = Går med…
sharing-failed = Det gick inte.

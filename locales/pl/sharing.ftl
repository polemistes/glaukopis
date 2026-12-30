# Sharing a document through a server, and joining one that is shared.

## Before the document is shared

sharing-share-title = Udostępnij ten dokument
sharing-lead = Inni mogą wtedy pracować nad dokumentem razem z tobą, w tym samym czasie, przez serwer. Dokument pozostaje też na twoim komputerze i można nad nim pracować bez serwera.
sharing-server = Serwer
sharing-unreachable = Nie można połączyć się z serwerem.
sharing-unencrypted = To, co wysyłane do tego serwera, nie jest po drodze szyfrowane. Używaj go w sieci, której ufasz.
sharing-password = Hasło serwera
sharing-password-hint = Wymagane od tych, którzy przez niego udostępniają dokumenty. Zaproszeni go nie potrzebują.
sharing-your-name = Twoje imię i nazwisko
sharing-your-name-hint = Pokazywane tym, którym udostępniasz dokument.
sharing-share = Udostępnij
sharing-sharing = Udostępnianie…
sharing-share-failed = Nie udało się udostępnić dokumentu.

## While it is shared

sharing-shared-title = Udostępniony dokument
# Under the title: the server the document is shared through.
sharing-through = Przez { $server }
sharing-connected = Połączono. To, co napisane, jest od razu u innych.
sharing-connecting = Łączenie…
sharing-offline = Nie można połączyć się z serwerem. To, co piszesz, jest zachowywane tutaj i zostanie przesłane, gdy będzie można.
sharing-too-large = Serwer nie przyjmuje ostatnich zmian: z nimi dokument byłby większy, niż serwer przechowuje. Są zachowane tutaj. Kto prowadzi serwer, może pozwolić na większe dokumenty.
# Said in the sharing window, and once in a dialog when it is found, where someone else has written in a shared document with a later version of Glaukopis than this one, in a form of the texts this one does not know. "Then" is when Glaukopis has been updated.
sharing-later = W tym dokumencie pisano w nowszej wersji Glaukopis. Zaktualizuj Glaukopis, by pracować nad nim z innymi. To, co piszesz, jest zachowywane tutaj i wtedy do nich trafi.
# The title of the dialog that says sharing-later.
sharing-later-title = Pisano w nowszej wersji
# Whether the sources of the elements, what is known of them and what the pictures say of themselves go to the others (record 0148).
sharing-whence = Dołącz źródła i metadane
sharing-whence-on-title = Dołączyć źródła i metadane?
sharing-whence-on = Inni zobaczą, skąd pochodzi każdy element i co o nim wiadomo.
sharing-whence-on-confirm = Dołącz
sharing-whence-off-title = Pominąć źródła i metadane?
sharing-whence-off = Zostaną wyjęte z dokumentu i zachowane na tym komputerze. Tego, co inni już dostali, nie da się im odebrać.
sharing-whence-off-confirm = Pomiń

## Invitations

sharing-invite = Zaproś
sharing-code-label = Kod zaproszenia
sharing-copy = Kopiuj zaproszenie
sharing-copied-button = Skopiowano
# "join" is the name of the button that joins a shared document, in italics;
# "expires" says for whom and how long the code is good: sharing-for-one and those below it.
sharing-invite-hint = Wyślij go zapraszanej osobie, która wybiera { $join } i wpisuje serwer oraz kod. Jest { $expires }.
sharing-make-code = Zrób kod zaproszenia
sharing-make-another = Zrób kolejny kod
sharing-options = Opcje
sharing-fewer-options = Mniej opcji
sharing-for = Dla
sharing-one-person = Jednej osoby
sharing-several-people = Kilku osób
sharing-good-for = Ważny przez
sharing-a-day = Dzień
sharing-a-week = Tydzień
sharing-a-month = Miesiąc
sharing-until-withdrawn = Do wycofania
sharing-withdraw = Wycofaj
# What is said of a code that was made before, in a list with a dot between:
# "made yesterday · for one person · 6 days left · used once". $when: as `ago` writes it.
sharing-made = zrobiony { $when }
sharing-codes-once = Kod jest pokazywany raz, gdy powstaje: serwer nie przechowuje z niego więcej, niż potrzebuje, by go rozpoznać. By wysłać kod ponownie, zrób nowy.
sharing-for-several = dla kilku osób
sharing-for-one = dla jednej osoby
sharing-for-more = { $count ->
    [one] jeszcze dla { $count } osoby
    [few] jeszcze dla { $count } osób
    [many] jeszcze dla { $count } osób
   *[other] jeszcze dla { $count } osób
}
sharing-hours-left = jeszcze { $count } godz.
sharing-days-left = { $count ->
    [one] jeszcze { $count } dzień
    [few] jeszcze { $count } dni
    [many] jeszcze { $count } dni
   *[other] jeszcze { $count } dni
}
sharing-used = { $count ->
    [one] użyty raz
    [few] użyty { $count } razy
    [many] użyty { $count } razy
   *[other] użyty { $count } razy
}
# The invitation that is copied, to be sent to the one invited: three lines,
# of which this is the first. "join" is the name of the button that joins a shared document.
sharing-invitation = Dołącz do „{ $project }” w Glaukopis: wybierz „{ $join }” i wpisz
sharing-invitation-server = Serwer: { $server }
sharing-invitation-code = Kod: { $code }
sharing-copied = Zaproszenie skopiowano
sharing-copied-detail = Wklej je do wiadomości do zapraszanej osoby.
sharing-invite-failed = Nie udało się zrobić zaproszenia
sharing-copy-failed = Nie udało się skopiować zaproszenia
sharing-withdraw-failed = Nie udało się wycofać zaproszenia

## Who has the document

sharing-who = Uczestnicy
sharing-list-unreachable = Lista jest na serwerze, z którym nie można się połączyć.
# The owner, when it is not you; only the first letter is shown, in a circle.
sharing-owner = Właściciel
sharing-the-owner = Właściciel
sharing-you = { $name } (ty)
sharing-here = Teraz tutaj
sharing-not-here = Teraz nie ma
# "ago" is how long ago it was: "3 hours ago", "yesterday".
sharing-last-here = Ostatnio tutaj { $ago }
sharing-remove-member = Usuń { $name }
sharing-none-joined = Nikt jeszcze nie dołączył.
sharing-remove-title = Usunąć { $name }?
sharing-remove-message = { $name } zachowuje dokument w obecnym stanie i nie dostaje już tego, co zostanie napisane potem.
sharing-remove-failed = Nie udało się usunąć: { $name }
# What the others see you called, when you have not given a name.
sharing-name-owner = Właściciel
sharing-name-member = Współpracownik
# The others who have the document open, shown by their initials.
sharing-present = Teraz tutaj: { $names }
sharing-is-here = { $name } jest tutaj

## Ending the sharing

sharing-stop = Przestań udostępniać
sharing-stop-title = Przestać udostępniać ten dokument?
sharing-stop-message = Dokument jest zdejmowany z serwera. Ty i wszyscy, którym go udostępniono, zachowujecie go w obecnym stanie, każdy u siebie.
sharing-stopped = Dokument nie jest już udostępniony
sharing-leave = Opuść
sharing-leave-project = Opuść dokument
sharing-leave-title = Opuścić ten dokument?
sharing-leave-message = Zachowujesz dokument w obecnym stanie. Nie dostajesz już tego, co piszą inni, ani oni tego, co piszesz ty.
sharing-left = Opuszczono dokument
sharing-untold-title = Nie udało się powiadomić serwera
# "error" is what went wrong, as it was told.
sharing-untold-message = Mimo to można zakończyć udostępnianie na tym komputerze; dokument pozostaje wtedy na serwerze, aż da się go powiadomić. { $error }
sharing-end-here = Zakończ tutaj
sharing-keep = Udostępniaj dalej
sharing-end-failed = Nie udało się zakończyć udostępniania

## Joining a shared document

sharing-join-title = Dołącz do udostępnionego dokumentu
sharing-join-about = Z serwerem i kodem, które ci przysłano
sharing-code = Kod
sharing-your-name-join-hint = Pokazywane innym w dokumencie.
sharing-join = Dołącz
sharing-joining = Dołączanie…
sharing-failed = To się nie udało.

# Sharing a document through a server, and joining one that is shared.

## Before the document is shared

sharing-share-title = Sdílet tento dokument
sharing-lead = Ostatní pak mohou na dokumentu pracovat s vámi, současně, přes server. Zůstane i ve vašem počítači a lze na něm pracovat i bez serveru.
sharing-server = Server
sharing-unreachable = Server je nedostupný.
sharing-unencrypted = Co se tomuto serveru posílá, není cestou šifrováno. Používejte ho v síti, které důvěřujete.
sharing-password = Heslo serveru
sharing-password-hint = Žádá se od těch, kdo přes něj sdílejí dokumenty. Ti, které pozvete, žádné nepotřebují.
sharing-your-name = Vaše jméno
sharing-your-name-hint = Zobrazuje se těm, s nimiž dokument sdílíte.
sharing-share = Sdílet
sharing-sharing = Sdílí se…
sharing-share-failed = Dokument nelze sdílet.

## While it is shared

sharing-shared-title = Sdílený dokument
# Under the title: the server the document is shared through.
sharing-through = Přes { $server }
sharing-connected = Připojeno. Co se napíše, mají ostatní hned.
sharing-connecting = Připojuje se…
sharing-offline = Server je nedostupný. Co píšete, se uchovává zde a odešle se, až to půjde.
sharing-too-large = Server nepřijímá poslední změny: s nimi by byl dokument větší, než server uchovává. Jsou uchovány zde. Kdo server spravuje, může povolit větší dokumenty.
# Said in the sharing window, and once in a dialog when it is found, where someone else has written in a shared document with a later version of Glaukopis than this one, in a form of the texts this one does not know. "Then" is when Glaukopis has been updated.
sharing-later = Do tohoto dokumentu psala novější verze Glaukopis. Chcete-li na něm pracovat s ostatními, aktualizujte Glaukopis. Co napíšete, se uchovává zde a potom se připojí.
# The title of the dialog that says sharing-later.
sharing-later-title = Psala do něj novější verze
# Whether the sources of the elements, what is known of them and what the pictures say of themselves go to the others (record 0148).
sharing-whence = Včetně zdrojů a metadat
sharing-whence-on-title = Zahrnout zdroje a metadata?
sharing-whence-on = Ostatní uvidí, odkud který prvek pochází a co je o něm známo.
sharing-whence-on-confirm = Zahrnout
sharing-whence-off-title = Vynechat zdroje a metadata?
sharing-whence-off = Odeberou se z dokumentu a uchovají v tomto počítači. Co ostatní už dostali, jim zůstane.
sharing-whence-off-confirm = Vynechat

## Invitations

sharing-invite = Pozvat
sharing-code-label = Kód pozvánky
sharing-copy = Kopírovat pozvánku
sharing-copied-button = Zkopírováno
# "join" is the name of the button that joins a shared document, in italics;
# "expires" says for whom and how long the code is good: sharing-for-one and those below it.
sharing-invite-hint = Pošlete ji tomu, koho zvete; zvolí { $join } a zadá server a kód. Platí { $expires }.
sharing-make-code = Vytvořit kód pozvánky
sharing-make-another = Vytvořit další kód
sharing-options = Možnosti
sharing-fewer-options = Méně možností
sharing-for = Pro
sharing-one-person = Jednu osobu
sharing-several-people = Více osob
sharing-good-for = Platí
sharing-a-day = Den
sharing-a-week = Týden
sharing-a-month = Měsíc
sharing-until-withdrawn = Do odvolání
sharing-withdraw = Odvolat
# What is said of a code that was made before, in a list with a dot between:
# "made yesterday · for one person · 6 days left · used once". $when: as `ago` writes it.
sharing-made = vytvořen { $when }
sharing-codes-once = Kód se zobrazí jednou, při vytvoření: server si z něj uchovává jen tolik, aby ho poznal. Chcete-li ho poslat znovu, vytvořte nový.
sharing-for-several = pro více osob
sharing-for-one = pro jednu osobu
sharing-for-more = { $count ->
    [one] pro { $count } další
    [few] pro { $count } další
   *[other] pro { $count } dalších
}
sharing-hours-left = zbývá { $count } h
sharing-days-left = { $count ->
    [one] zbývá { $count } den
    [few] zbývají { $count } dny
   *[other] zbývá { $count } dní
}
sharing-used = { $count ->
    [one] použit jednou
    [few] použit { $count }krát
   *[other] použit { $count }krát
}
# The invitation that is copied, to be sent to the one invited: three lines,
# of which this is the first. "join" is the name of the button that joins a shared document.
sharing-invitation = Připojte se k „{ $project }“ v Glaukopis: zvolte „{ $join }“ a zadejte
sharing-invitation-server = Server: { $server }
sharing-invitation-code = Kód: { $code }
sharing-copied = Pozvánka byla zkopírována
sharing-copied-detail = Vložte ji do zprávy tomu, koho zvete.
sharing-invite-failed = Pozvánku nelze vytvořit
sharing-copy-failed = Pozvánku nelze zkopírovat
sharing-withdraw-failed = Pozvánku nelze odvolat

## Who has the document

sharing-who = Členové
sharing-list-unreachable = Seznam je na serveru, který je nedostupný.
# The owner, when it is not you; only the first letter is shown, in a circle.
sharing-owner = Vlastník
sharing-the-owner = Vlastník
sharing-you = { $name } (vy)
sharing-here = Teď zde
sharing-not-here = Teď nepřítomen
# "ago" is how long ago it was: "3 hours ago", "yesterday".
sharing-last-here = Naposledy zde { $ago }
sharing-remove-member = Odebrat { $name }
sharing-none-joined = Zatím se nikdo nepřipojil.
sharing-remove-title = Odebrat { $name }?
sharing-remove-message = { $name } si ponechá dokument, jak je teď, a už nebude dostávat, co se napíše potom.
sharing-remove-failed = { $name } nelze odebrat
# What the others see you called, when you have not given a name.
sharing-name-owner = Vlastník
sharing-name-member = Spolupracovník
# The others who have the document open, shown by their initials.
sharing-present = Teď zde: { $names }
sharing-is-here = { $name } je zde

## Ending the sharing

sharing-stop = Ukončit sdílení
sharing-stop-title = Ukončit sdílení tohoto dokumentu?
sharing-stop-message = Dokument se odebere ze serveru. Vy i všichni, s nimiž jste ho sdíleli, si ho ponecháte, jak je teď, každý sám.
sharing-stopped = Dokument už není sdílen
sharing-leave = Odejít
sharing-leave-project = Odejít z dokumentu
sharing-leave-title = Odejít z tohoto dokumentu?
sharing-leave-message = Dokument si ponecháte, jak je teď. Už nebudete dostávat, co píší ostatní, ani oni, co píšete vy.
sharing-left = Odešli jste z dokumentu
sharing-untold-title = Server nelze uvědomit
# "error" is what went wrong, as it was told.
sharing-untold-message = Sdílení můžete přesto ukončit v tomto počítači; dokument pak zůstane na serveru, dokud ho nepůjde uvědomit. { $error }
sharing-end-here = Ukončit zde
sharing-keep = Dál sdílet
sharing-end-failed = Sdílení nelze ukončit

## Joining a shared document

sharing-join-title = Připojit se ke sdílenému dokumentu
sharing-join-about = Se serverem a kódem, které jste dostali
sharing-code = Kód
sharing-your-name-join-hint = Zobrazuje se ostatním v dokumentu.
sharing-join = Připojit se
sharing-joining = Připojuje se…
sharing-failed = To se nepodařilo.

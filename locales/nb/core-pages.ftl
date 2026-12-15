## Hva kjernen sier om sidene til et dokument, vist i visningen Sider.

# Det som ikke ble funnet, i error-not-found.
core-pages-the-pages = sidene til dokumentet
core-pages-stopped = Sidene lages ikke lenger.
core-pages-time = Sidene tok lengre tid å lage enn de kan, og ble stoppet.
core-pages-memory = Sidene tok mer minne enn de kan, og ble stoppet.
# $message: hvorfor, slik systemet eller programmet sa det, på engelsk.
core-pages-ended = Sidene kunne ikke lages: { $message }
# Sidene lages av en egen prosess, og systemet ville ikke starte den.
core-pages-not-started = Sidene kunne ikke lages: prosessen som lager dem, kunne ikke startes.
# $message: hva som er galt i det, på engelsk.
core-pages-design-unread = Utseendet til dokumentet kunne ikke leses, så det ser enkelt ut: { $message }
# $path: navnet på innstillingen, slik det er lagret: styles/text/size.
core-pages-change-unread = En endring i utseendet til dokumentet kunne ikke leses, og er utelatt: { $path }
# Ord i teksten som viser til siden noe står på: «se side 47».
core-pages-nowhere = { $count ->
    [one] En sidehenvisning i teksten viser til noe som ikke står på noen side. Den er satt som ?.
   *[other] Sidehenvisninger i teksten viser, på { $count } steder, til noe som ikke står på noen side. De er satt som ?.
}
# Et dokument har med seg filene til skriftene sine, så det ser likt ut andre steder. $name: navnet på filen.
core-pages-font-too-large = Skriftfilen «{ $name }» er større enn { $most } MB, som er det meste et dokument kan ha med seg: der skriften ikke er installert, brukes en annen.
# En profil sier hvordan en trykkpresse trykker, så fargene i et dokument kan bli fargene den trykker med. $name: navnet på profilen; $message: hvorfor, slik programmet sa det, på engelsk.
core-pages-press-unread = Profilen til trykkpressen «{ $name }» kunne ikke leses: { $message }
# Profilen er for en skjerm eller en skanner, ikke for en presse som trykker med farger.
core-pages-press-not-inks = «{ $name }» er ingen profil for en trykkpresse.

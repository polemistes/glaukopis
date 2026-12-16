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
# En fil for trykkeriet nevner profilen til trykkpressen, som må være av en versjon standarden (PDF/X-4) kjenner. $version: som 4.3.
core-pages-press-too-new = Profilen til trykkpressen «{ $name }» er av versjon { $version }, som er nyere enn en PDF for trykk kan ha: høyst 4.2.
# Tittelen på en PDF for trykk der dokumentet ikke har noen.
core-pages-untitled = Uten tittel
# En PDF for arkivering (PDF/A) har hver bokstav tegnet med en skrift som er i den. $letters: bokstavene; $page: sidenummeret, eller 0 der det ikke er kjent.
core-pages-archive-letters = { $page ->
    [0] En PDF for arkivering kan ikke lages: bokstavene «{ $letters }» finnes ikke i noen skrift som er der.
   *[other] En PDF for arkivering kan ikke lages: bokstavene «{ $letters }» på side { $page } finnes ikke i noen skrift som er der.
}
# $font: navnet på skriften, slik den kaller seg selv.
core-pages-archive-licence = En PDF for arkivering kan ikke lages: lisensen til skriften «{ $font }» tillater ikke at den legges inn i en fil.
# En fargeovergang som gjentar seg eller går rundt, slik en tegning kan ha, er ikke tillatt i en PDF for arkivering. $page som over.
core-pages-archive-shading = { $page ->
    [0] En PDF for arkivering kan ikke lages: et bilde har en fargeovergang som gjentar seg eller går rundt, og det kan ikke en slik fil ha.
   *[other] En PDF for arkivering kan ikke lages: et bilde på side { $page } har en fargeovergang som gjentar seg eller går rundt, og det kan ikke en slik fil ha.
}
# En spesialfarge er en egen trykkfarge, trykt etter navnet sitt. $name: navnet.
core-pages-archive-ink = En PDF for arkivering kan ikke lages: spesialfargen «{ $name }» er sagt å se ut på to måter.
core-pages-archive-too-large = En PDF for arkivering kan ikke lages: dokumentet er større enn en slik fil kan være.
core-pages-archive-not-made = En PDF for arkivering kunne ikke lages av dette dokumentet.
# En fil som skulle være profilen for en presse, er langt større enn noen slik er.
core-pages-press-too-large = «{ $name }» er for stor til å være profilen for en trykkpresse.

# Det kjernen sier om en del av skjermen klippet ut (glaukopis --cut, record 0164), på bokmål.
# Se locales/README.md.

core-cut-unread = bildet av skjermen kunne ikke leses
core-cut-empty = ingenting av skjermen ble merket
core-cut-title = Glaukopis bildefangst
core-cut-no-way = Skjermen kan ikke leses på dette skrivebordet{ $desktop ->
        [none] {""}
       *[other] {" "}({ $desktop })
    }. Det trengs skrivebordets del av skjermbildeportalen (som xdg-desktop-portal-gnome, -kde, -wlr eller -hyprland), eller programmet grim, på et skrivebord som lar grim lese skjermen.
core-cut-no-session = Skjermen kan ikke leses: Glaukopis ble ikke startet på et skrivebord.
core-cut-failed = Skjermen kunne ikke leses: { $reason }
core-cut-not-allowed = Skjermen kunne ikke leses. På macOS må Glaukopis få lov til skjermopptak, under Personvern og sikkerhet i Systeminnstillinger.
core-cut-portal-ended = skrivebordet avsluttet spørsmålet uten et bilde

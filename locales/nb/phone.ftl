# Siden på telefonen, på bokmål: de få ordene som er dens egne. Resten er
# Snutters, innstillingenes, synkroniseringens og redigeringens. Se
# locales/README.md.

# Pilen øverst i en snutt og i innstillingene.
phone-back = Tilbake
# Knappen øverst i en snutt som åpner det mer som kan gjøres med det.
phone-more = Mer
# Linjen over snuttene: det som ble skrevet her, har ikke nådd serveren, som ikke kan nås nå.
phone-waiting = Tatt vare på her, og sendes når serveren kan nås
# Linjen over snuttene: synkroniseringen sier at noe er galt; trykket på, åpner den innstillingene, som sier hva.
phone-problem = Noe er galt med synkroniseringen
# I raden nederst i lista, og i raden over tastaturet i en snutt: kameraet, som lager en bildesnutt av hvert bilde som blir tatt.
phone-photograph = Ta bilde
# Knappen i raden over tastaturet som åpner systemets velger av bilder, og lager en bildesnutt av hvert bilde som ble valgt, ved siden av snutten. Navnet på meldingen er det samme som da den tok filer også.
phone-picture-or-file = Bilde
# Sagt under overskriften om at noen filer ikke kunne tas inn, om en valgt fil som er større enn en snutt tar; $most er et antall megabyte.
phone-file-too-large = { $name } er større enn { $most } MB
# Under navnet på en bunke i lista: hvor mange snutter den rommer, også de i bunkene i den.
phone-stack-count = { $count ->
    [one] { $count } snutt
   *[other] { $count } snutter
}
# Sagt der en bunke som ikke rommer noe, står.
phone-stack-empty = Ingenting i denne bunken
# I menyen til en snutt: åpner arket med bunkene i mappen den ligger i, for å legge den i en. Tittelen på arket også.
phone-stack-put = Legg i en bunke
# I arket med bunkene, der snutten ligger i en: tar den ut, løs i mappen sin.
phone-stack-take-out = Ta ut av bunken
# Sagt i arket med bunkene der mappen ikke har noen.
phone-stack-none = Ingen bunker i denne mappen
# Sagt under overskriften om at noen filer ikke kunne tas inn, om en valgt fil som ikke er et bilde: en snutt er en tekst eller et bilde, og en telefon har ingen Filer å legge den i. $name er filens navn.
phone-not-a-picture = { $name } er ikke et bilde. Bare bilder kan legges til her.
# Sagt når bilder er lagt ved siden av en snutt, med Vis for å gå til dem; $count er hvor mange.
phone-pictures-added = { $count ->
    [one] Bildet er lagt til
   *[other] { $count } bilder er lagt til
}
# Over linjene som sier hvor en snutt kommer fra, én for hver av kildene.
phone-from = Fra
# Over linjene som sier hva annet som er kjent om en snutt.
phone-about = Om
# Foran navnet på en kilde i linjene under Fra: hva kilden er.
phone-from-web = Nettside
phone-from-reference = Referanse
phone-from-file = Fil
phone-from-words = Ord
phone-from-element = Et dokument
# Foran en verdi i linjene under Om.
phone-about-collected = Samlet
phone-about-way = Hvordan
phone-about-program = Program
phone-about-device = Enhet
phone-about-writer = Skribent
phone-about-app = App
phone-about-caption = Bildetekst
# Verdien av Hvordan: måten en snutt kom på.
phone-way-written = Skrevet
phone-way-pasted = Limt inn
phone-way-file = En fil
phone-way-selection = Et utvalg av en side
phone-way-area = Et område av en side
phone-way-image = Et bilde av en side
phone-way-page = En side
phone-way-window = Vinduet for en snutt
phone-way-shared = Delt fra en app
phone-way-camera = Tatt med kamera
phone-way-read = Lest i en fil
phone-way-import = Importert
# Over valgene i filteret som snevrer snuttene inn til en slags: tekst eller bilde.
phone-kind = Type
phone-kind-text = Tekst
phone-kind-image = Bilde
# I innstillingene, under Snutter, navnet på valget av mappen som tar imot det som kommer utenfra, slik en snutt delt fra en annen app gjør.
phone-receives = Snutter utenfra havner i
# I innstillingene, under Snutter, navnet på feltet for hva navnene på snutter som ikke får noe navn begynner med.
phone-prefix = Navn begynner med
# Under det feltet, et navn slik et som ble laget nå ville blitt; $name er navnet.
phone-prefix-example = For eksempel { $name }
# Raden nederst i lista over snutter, med måtene å fange noe på: navnet, lest opp av en skjermleser.
phone-ways = Ny snutt
# I den raden: en tom tekstsnutt å skrive i, med tastaturet oppe.
phone-write = Skriv
# Kameraskjermen: den runde knappen som tar et bilde, lest opp av en skjermleser.
phone-camera-shutter = Ta et bilde
# Kameraskjermen: hvor mange bilder som er tatt siden den ble åpnet.
phone-camera-count = { $count ->
    [one] { $count } bilde
   *[other] { $count } bilder
}
# Kameraskjermen: det siste bildet som ble tatt, vist lite; trykket på, vises det helt, så det kan slettes. Lest opp av en skjermleser.
phone-camera-last = Det siste bildet
# Kameraskjermen, der appens kamera ikke kan brukes: knappen som åpner telefonens egen kameraapp i stedet.
phone-camera-system = Åpne kameraet
# Sagt der et bilde ikke kunne tas på kameraskjermen; det som gikk galt, følger.
phone-camera-not-taken = Bildet ble ikke tatt
# I innstillingene, overskriften for det som gjøres med bilder før de tas vare på: bilder tatt i appen, valgt, eller delt fra en annen app.
phone-photographs = Bilder
# Valget under den: bildene tas vare på slik kameraet laget dem.
phone-photographs-as-they-are = Slik de er
# Valget under den: bildene tas vare på gjort mindre, som JPEG-filer av størrelsen og kvaliteten som er satt under.
phone-photographs-smaller = Mindre
# Under Mindre: feltet for hvor mange piksler den lengste siden av et bilde som er gjort mindre, er.
phone-photographs-longest = Lengste side, i piksler
# Under Mindre: feltet for kvaliteten på JPEG-fila, 1 til 100.
phone-photographs-quality = Kvalitet, 1 til 100
# Under Mindre: at bildet slik det kom, ikke tas vare på ved siden av det mindre.
phone-photographs-not-kept = Bare det mindre bildet tas vare på, ikke bildet slik det kom.

## The app that collects (stage 6 of the plan of a general writing program).

# The title of the first place: what was collected on the phone.
phone-collected-title = Samlet
phone-new-snippet = Ny snutt
# Pictures or other files chosen in the system's picker, collected as one thing.
phone-collect-files = Bilde eller fil
phone-file-not-collected = Filen ble ikke samlet
phone-text-not-sent = Teksten ble ikke sendt
# Said under the buttons where the phone is in no home of synchronization.
phone-collected-no-home = Ingenting blir sendt før telefonen er koblet til datamaskinene dine, i innstillingene.
phone-collected-kept = Det du samler, går til innboksen på datamaskinene dine, og blir også her.
phone-collected-not-kept = Det du samler, går til innboksen på datamaskinene dine, og forsvinner fra telefonen når det er sendt.
# The mark on something collected that has not yet gone to the server.
phone-collected-unsent = Ikke sendt
phone-collected-none = Ingenting samlet ennå
phone-collected-delete = Slett
phone-collected-delete-title = Slette fra telefonen?
phone-collected-delete-sent = Det er sendt, og blir i innboksen på datamaskinene dine.
phone-collected-delete-unsent = Det er ikke sendt, og kommer ikke fram til datamaskinene dine.
phone-collected-not-deleted = Det kunne ikke slettes
# The setting of whether what was collected stays on the phone once it is sent.
phone-keep = Behold det som er samlet på denne telefonen
phone-keep-on = Behold på telefonen
phone-keep-off = Fjern når det er sendt

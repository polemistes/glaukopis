# What the core says of languages of spelling and of OCR that are imported
# (ADR 0032). See locales/README.md.

# $message is what was wrong with it.
core-packages-manifest = Paketin luetteloa ei voi lukea: { $message }
# $file is the name of the file; $message what was wrong with it.
core-packages-not-zip = Tiedostoa ”{ $file }” ei voi lukea zip-tiedostona: { $message }
core-packages-too-large = ”{ $file }” on suurempi kuin kielipaketti saa olla.
core-packages-nothing = Valitussa ei ole oikeinkirjoituksen sanastoa (.aff- ja .dic-tiedostoa) eikä Tesseractin tietoja (.traineddata-tiedostoa).
# $name is the name a package would give its files.
core-packages-bad-name = ”{ $name }” ei voi olla kielen nimi: nimessä on kirjaimia, numeroita, _ ja -, ja se alkaa kielellä, esimerkiksi nb_NO tai nor.
core-packages-empty = ”{ $file }” on tyhjä.
# $url is the address; $status the number the server answered with.
core-packages-fetch-status = Osoitteesta { $url } ei voitu hakea: palvelin vastasi { $status }.
# $server is the address of the server, or the folder.
core-packages-index = Palvelimen { $server } tarjontaa ei voi lukea: { $message }
core-packages-checksum = ”{ $file }” ei ole se, mikä sen palvelimen mukaan piti olla. Mitään ei tuotu; yritä myöhemmin uudelleen.
# What the site says is the newest version of Glaukopis (record 0099). $server is its address.
core-packages-version = Palvelimen { $server } tietoa uusimmasta versiosta ei voi lukea: { $message }

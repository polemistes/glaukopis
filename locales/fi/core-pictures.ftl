# What the core says of the store of pictures, in English.
# See locales/README.md.

core-pictures-not-a-picture = tiedosto ei ole käyttökelpoinen kuva: PNG, JPEG, SVG, GIF, WebP, TIFF tai BMP
core-pictures-unreadable = kuvaa ei voitu lukea: { $error }
core-pictures-not-as-asked = saapunut ei ole se kuva, jota pyydettiin
core-pictures-too-large = kuva on suurempi kuin { $most } Mt, joka on kuvan enimmäiskoko
core-pictures-not-whole = kuva ei saapunut kokonaan
# Shown after "not found: ".
core-pictures-the-picture = kuva
# What a picture that came without a name is called, before the ending of
# its file: "picture.png".
core-pictures-unnamed = kuva

# A simple image editor (docs/plans/a-simple-image-editor.md).
# Put before the ending of a copy's name: "plate (edited).jpg", "plate (edited 2).jpg".
core-pictures-edited = muokattu
# Likewise: "plate (smaller).jpg".
core-pictures-smaller = pienempi
# Likewise, of a copy without what the image says of itself, where and when
# it was taken and with what: "plate (without details).jpg".
core-pictures-without-details = ilman metatietoja
core-pictures-not-editable = piirroksessa ei ole muokattavia kuvapisteitä
core-pictures-nothing-changed = mitään ei ollut muutettu

# An image split in two (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 4).
# Put before the ending of a half's name: "plate (left).jpg", "plate (right).jpg".
core-pictures-left = vasen
core-pictures-right = oikea
core-pictures-split-too-narrow = kuva on liian kapea jaettavaksi

# Many images at once: their folds looked for, and the images split (stage 5 of the same plan).
core-pictures-batch-stopped = Kuvien käsittely keskeytettiin.
core-pictures-batch-time = Kuvien käsittely kesti sallittua kauemmin, ja se keskeytettiin. Jokin kuva voi olla vioittunut tai tehty tavalla, jota ei voi lukea.
core-pictures-batch-memory = Kuvien käsittely vei sallittua enemmän muistia, ja se keskeytettiin. Jokin kuva voi olla vioittunut tai tehty tavalla, jota ei voi lukea.
core-pictures-batch-failed = Kuvia ei voitu käsitellä: { $message }
core-pictures-batch-not-started = Kuvia ei voitu käsitellä, koska sen tekevää prosessia ei voitu käynnistää: { $message }

# The surfaces as things of their own: their rows in the list at the left,
# making, naming and deleting one, and what is said where one cannot be shown.
# What is seen and done on a surface is in surface.ftl.
# See locales/README.md.

# The row that holds the surfaces, first in the list at the left.
surfaces-title = Pinnat
surfaces-new = Uusi pinta
# The field in which a surface is named, in its row.
surfaces-name = Pinnan nimi
surfaces-list-unreadable = Pintoja ei voitu lukea
surfaces-make-failed = Pintaa ei voitu tehdä
surfaces-rename-failed = Pintaa ei voitu nimetä uudelleen

## Deleting a surface, and bringing it back

surfaces-delete-message = Pinta siirretään Glaukopiin roskakoriin, josta sen voi palauttaa. Asiakirjoihin, joista sen kortit on kopioitu, ei kosketa.
surfaces-delete-confirm = Poista pinta
surfaces-delete-failed = Pintaa ei voitu poistaa
# In the menu of the row Surfaces: opens the list of those deleted.
surfaces-deleted = { $count ->
    [one] { $count } poistettu pinta
   *[other] { $count } poistettua pintaa
}
surfaces-trash-title = Poistetut pinnat
surfaces-restored = ”{ $name }” on taas pintojen joukossa
surfaces-restore-failed = Pintaa ei voitu palauttaa
surfaces-not-in-trash = Pinta ei ole enää roskakorissa.
surfaces-purge-message = Pinnalla olevaa ei voi palauttaa tämän jälkeen.
surfaces-purge-failed = Pintaa ei voitu poistaa

## Showing a surface

surfaces-unreadable = Pintaa ei voitu avata
surfaces-later = Tämän pinnan on kirjoittanut Glaukopiin myöhempi versio. Avaa se päivittämällä Glaukopis.

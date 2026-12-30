# The surfaces as things of their own: their rows in the list at the left,
# making, naming and deleting one, and what is said where one cannot be shown.
# What is seen and done on a surface is in surface.ftl.
# See locales/README.md.

# The row that holds the surfaces, first in the list at the left.
surfaces-title = Suprafețe
surfaces-new = Suprafață nouă
# The field in which a surface is named, in its row.
surfaces-name = Numele suprafeței
surfaces-list-unreadable = Suprafețele nu s-au putut citi
surfaces-make-failed = Suprafața nu s-a putut face
surfaces-rename-failed = Suprafața nu s-a putut redenumi

## Deleting a surface, and bringing it back

surfaces-delete-message = Suprafața se mută în coșul lui Glaukopis, de unde poate fi readusă. Documentele din care au fost copiate fișele ei nu sunt atinse.
surfaces-delete-confirm = Șterge suprafața
surfaces-delete-failed = Suprafața nu s-a putut șterge
# In the menu of the row Surfaces: opens the list of those deleted.
surfaces-deleted = { $count ->
    [one] { $count } suprafață ștearsă
    [few] { $count } suprafețe șterse
   *[other] { $count } de suprafețe șterse
}
surfaces-trash-title = Suprafețe șterse
surfaces-restored = „{ $name }” este din nou printre suprafețe
surfaces-restore-failed = Suprafața nu s-a putut readuce
surfaces-not-in-trash = Suprafața nu mai este în coș.
surfaces-purge-message = Ce stă pe suprafață nu mai poate fi readus după aceasta.
surfaces-purge-failed = Suprafața nu s-a putut șterge definitiv

## Showing a surface

surfaces-unreadable = Suprafața nu s-a putut deschide
surfaces-later = Această suprafață a fost scrisă de o versiune mai nouă a lui Glaukopis. Actualizați Glaukopis ca să o deschideți.

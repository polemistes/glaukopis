# The surfaces as things of their own: their rows in the list at the left,
# making, naming and deleting one, and what is said where one cannot be shown.
# What is seen and done on a surface is in surface.ftl.
# See locales/README.md.

# The row that holds the surfaces, first in the list at the left.
surfaces-title = Murais
surfaces-new = Novo mural
# The field in which a surface is named, in its row.
surfaces-name = Nome do mural
surfaces-list-unreadable = Não foi possível ler os murais
surfaces-make-failed = Não foi possível fazer o mural
surfaces-rename-failed = Não foi possível mudar o nome do mural

## Deleting a surface, and bringing it back

surfaces-delete-message = O mural é movido para o lixo do Glaukopis, de onde pode ser trazido de volta. Os documentos de onde os seus cartões foram copiados não são tocados.
surfaces-delete-confirm = Eliminar o mural
surfaces-delete-failed = Não foi possível eliminar o mural
# In the menu of the row Surfaces: opens the list of those deleted.
surfaces-deleted = { $count ->
    [one] { $count } mural eliminado
    [many] { $count } murais eliminados
   *[other] { $count } murais eliminados
}
surfaces-trash-title = Murais eliminados
surfaces-restored = «{ $name }» está de volta entre os murais
surfaces-restore-failed = Não foi possível trazer o mural de volta
surfaces-not-in-trash = O mural já não está no lixo.
surfaces-purge-message = O que está no mural não pode ser trazido de volta depois disto.
surfaces-purge-failed = Não foi possível remover o mural

## Showing a surface

surfaces-unreadable = Não foi possível abrir o mural
surfaces-later = Este mural foi escrito por uma versão posterior do Glaukopis. Atualize o Glaukopis para o abrir.

pictures-made-text = { $count ->
    [one] Et element av ordene som ble lest, er laget
   *[other] { $count } elementer av ordene som ble lest, er laget
}
pictures-split-made = { $count ->
    [one] Én side er laget, under et nytt element
   *[other] { $count } sider er laget, under et nytt element
}
pictures-without-details-done = Elementet viser { $name }
pictures-pdf-left-out = { $count ->
    [one] Ett element kunne ikke gjøres til en side.
   *[other] { $count } elementer kunne ikke gjøres til sider.
}
pictures-keep-all-under = Behold for alle under «{ $name }»

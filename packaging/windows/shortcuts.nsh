; The shortcuts of the Start menu that start Glaukopis in its roles of its
; own, each with a key (docs/plans/a-part-of-the-screen-cut.md, stage 5;
; record 0167): a quick document written in a window of its own, a part of
; the screen taken as a picture, and the same part again. They lie in a folder of the Start
; menu named after the program, as the MSI puts them, and go with it. A
; key is changed in the shortcut's properties. Ctrl+Alt with a letter is
; AltGr on most European keyboards (AltGr+E is the euro sign), which a key
; of a shortcut would take from the writing; Ctrl+Alt with a function key
; writes nothing.

!macro NSIS_HOOK_POSTINSTALL
  CreateDirectory "$SMPROGRAMS\${PRODUCTNAME}"
  ; The shortcuts of an earlier version, under the names they had.
  Delete "$SMPROGRAMS\${PRODUCTNAME}\New snippet.lnk"
  Delete "$SMPROGRAMS\${PRODUCTNAME}\A part of the screen.lnk"
  CreateShortcut "$SMPROGRAMS\${PRODUCTNAME}\Quick document.lnk" "$INSTDIR\${MAINBINARYNAME}.exe" "--snippet" "$INSTDIR\${MAINBINARYNAME}.exe" 0 SW_SHOWNORMAL "ALT|CONTROL|F7" "A document written in a window of its own, for the Inbox"
  CreateShortcut "$SMPROGRAMS\${PRODUCTNAME}\Glaukopis image grab.lnk" "$INSTDIR\${MAINBINARYNAME}.exe" "--cut" "$INSTDIR\${MAINBINARYNAME}.exe" 0 SW_SHOWNORMAL "ALT|CONTROL|F8" "A part of the screen taken as a picture, for the Inbox"
  CreateShortcut "$SMPROGRAMS\${PRODUCTNAME}\The same part again.lnk" "$INSTDIR\${MAINBINARYNAME}.exe" "--cut-again" "$INSTDIR\${MAINBINARYNAME}.exe" 0 SW_SHOWNORMAL "ALT|CONTROL|F9" "The part of the screen last marked, taken again"
!macroend

!macro NSIS_HOOK_POSTUNINSTALL
  ${If} $UpdateMode <> 1
    Delete "$SMPROGRAMS\${PRODUCTNAME}\Quick document.lnk"
    Delete "$SMPROGRAMS\${PRODUCTNAME}\Glaukopis image grab.lnk"
    Delete "$SMPROGRAMS\${PRODUCTNAME}\The same part again.lnk"
    RMDir "$SMPROGRAMS\${PRODUCTNAME}"
  ${EndIf}
!macroend

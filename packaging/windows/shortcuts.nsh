; The shortcuts of the Start menu that start Glaukopis in its roles of its
; own, each with a key (docs/plans/a-part-of-the-screen-cut.md, stage 5;
; record 0167): a snippet written in a window of its own, a part of the
; screen cut, and the same part again. They lie in a folder of the Start
; menu named after the program, as the MSI puts them, and go with it. A
; key is changed in the shortcut's properties. Ctrl+Alt with a letter is
; AltGr on most European keyboards (AltGr+E is the euro sign), which a key
; of a shortcut would take from the writing; Ctrl+Alt with a function key
; writes nothing.

!macro NSIS_HOOK_POSTINSTALL
  CreateDirectory "$SMPROGRAMS\${PRODUCTNAME}"
  CreateShortcut "$SMPROGRAMS\${PRODUCTNAME}\New snippet.lnk" "$INSTDIR\${MAINBINARYNAME}.exe" "--snippet" "$INSTDIR\${MAINBINARYNAME}.exe" 0 SW_SHOWNORMAL "ALT|CONTROL|F7" "A snippet written in a window of its own"
  CreateShortcut "$SMPROGRAMS\${PRODUCTNAME}\A part of the screen.lnk" "$INSTDIR\${MAINBINARYNAME}.exe" "--cut" "$INSTDIR\${MAINBINARYNAME}.exe" 0 SW_SHOWNORMAL "ALT|CONTROL|F8" "A part of the screen cut as an image snippet"
  CreateShortcut "$SMPROGRAMS\${PRODUCTNAME}\The same part again.lnk" "$INSTDIR\${MAINBINARYNAME}.exe" "--cut-again" "$INSTDIR\${MAINBINARYNAME}.exe" 0 SW_SHOWNORMAL "ALT|CONTROL|F9" "The part of the screen last marked, cut again"
!macroend

!macro NSIS_HOOK_POSTUNINSTALL
  ${If} $UpdateMode <> 1
    Delete "$SMPROGRAMS\${PRODUCTNAME}\New snippet.lnk"
    Delete "$SMPROGRAMS\${PRODUCTNAME}\A part of the screen.lnk"
    Delete "$SMPROGRAMS\${PRODUCTNAME}\The same part again.lnk"
    RMDir "$SMPROGRAMS\${PRODUCTNAME}"
  ${EndIf}
!macroend

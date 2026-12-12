; HourForge assisted setup. Startup preference lives in Settings.
!include "LogicLib.nsh"
!include "FileFunc.nsh"

!macro customWelcomePage
  !define MUI_WELCOMEPAGE_TITLE "Install HourForge"
  !define MUI_WELCOMEPAGE_TEXT "Schedule Steam sessions and breaks, then track your hours from the Windows tray.$\r$\n$\r$\nChoose where to install HourForge. You can configure Steam and Windows startup when you open the app.$\r$\n$\r$\nUpdating? Your library, profiles and history stay on this PC."
  !insertmacro MUI_PAGE_WELCOME
!macroend

!macro customFinishPage
Function StartAppCustom
  ${StdUtils.ExecShellAsUser} $0 "$INSTDIR\${APP_FILENAME}.exe" "open" ""
FunctionEnd
  !define MUI_FINISHPAGE_TITLE "HourForge is ready"
  !define MUI_FINISHPAGE_TEXT "Open HourForge and add a game from your Steam library.$\r$\n$\r$\nClosing the window keeps sessions running in the tray. To stop the app, right-click its tray icon and choose Quit."
  !define MUI_FINISHPAGE_RUN
  !define MUI_FINISHPAGE_RUN_TEXT "Open HourForge"
  !define MUI_FINISHPAGE_RUN_FUNCTION "StartAppCustom"
  !insertmacro MUI_PAGE_FINISH
!macroend

!macro customUnWelcomePage
  !define MUI_WELCOMEPAGE_TITLE "Remove HourForge"
  !define MUI_WELCOMEPAGE_TEXT "Setup will remove HourForge and its shortcuts.$\r$\n$\r$\nYou can keep your games, profiles, settings and session history for a future install."
  !insertmacro MUI_UNPAGE_WELCOME
!macroend

!macro customUnInstall
  ${ifNot} ${isUpdated}
    DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "HourForge"
    IfSilent silentUninstall guiUninstall
    silentUninstall:
      ClearErrors
      ${GetParameters} $R0
      ${GetOptions} $R0 "--delete-app-data" $R1
      IfErrors keepUserData
      Goto deleteUserData
    guiUninstall:
      MessageBox MB_YESNO|MB_ICONQUESTION|MB_DEFBUTTON2 "Also delete your HourForge data?$\r$\n$\r$\nYes permanently deletes your library, profiles, goals, settings and history. Choose No to keep them." IDNO keepUserData
    deleteUserData:
      RMDir /r "$LOCALAPPDATA\HourForge"
    keepUserData:
  ${endIf}
!macroend

Set sh = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")

appDir = "C:\Users\min\Desktop\외화선생님\app"
port = "8792"
url = "http://127.0.0.1:" & port & "/"

' 포트 8792가 이미 열려 있는지 확인 후 없으면 백그라운드로 로컬 서버 시작
checkCmd = "powershell -NoProfile -WindowStyle Hidden -Command ""if (-not (Test-NetConnection 127.0.0.1 -Port " & port & " -WarningAction SilentlyContinue).TcpTestSucceeded) { exit 1 }"""
rc = sh.Run(checkCmd, 0, True)
If rc <> 0 Then
  srvCmd = "python -m http.server " & port & " --bind 127.0.0.1 --directory """ & appDir & """"
  sh.Run srvCmd, 0, False
  WScript.Sleep 600
End If

chromePath = "C:\Program Files\Google\Chrome\Application\chrome.exe"
If fso.FileExists(chromePath) Then
  sh.Run """" & chromePath & """ --app=" & url, 1, False
Else
  sh.Run url, 1, False
End If

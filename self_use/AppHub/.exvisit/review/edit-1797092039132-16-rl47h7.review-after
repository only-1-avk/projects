param([Parameter(Mandatory=$true)][string]$Exe, [Parameter(Mandatory=$true)][string]$Data)
# End-to-end UI test: hotkey, search window, launch from search, launch from widget.
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
. (Join-Path $here 'ui_lib.ps1')
Add-Type -AssemblyName System.Windows.Forms, System.Drawing

Add-Type -TypeDefinition @'
using System;using System.Runtime.InteropServices;
public class Inp {
 [StructLayout(LayoutKind.Sequential)] public struct INPUT { public uint type; public KI ki; public long pad; }
 [StructLayout(LayoutKind.Sequential)] public struct KI { public ushort wVk; public ushort wScan; public uint dwFlags; public uint time; public IntPtr extra; }
 [DllImport("user32.dll")] public static extern uint SendInput(uint n, INPUT[] i, int size);
 [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
 [DllImport("user32.dll",CharSet=CharSet.Unicode)] public static extern int GetWindowText(IntPtr h, System.Text.StringBuilder s, int m);
 [DllImport("user32.dll",CharSet=CharSet.Unicode)] public static extern int GetClassName(IntPtr h, System.Text.StringBuilder s, int m);
 [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
 [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr h);
 [DllImport("user32.dll")] public static extern bool PostMessage(IntPtr h, uint m, IntPtr w, IntPtr l);
 [DllImport("user32.dll")] public static extern IntPtr SendMessage(IntPtr h, uint m, IntPtr w, IntPtr l);
 [DllImport("user32.dll")] public static extern void keybd_event(byte vk, byte scan, uint flags, IntPtr extra);
 public static void K(ushort vk, bool up) {
   var i = new INPUT(); i.type = 1; i.ki.wVk = vk; i.ki.dwFlags = up ? 2u : 0u;
   var a = new INPUT[] { i }; SendInput(1, a, Marshal.SizeOf(typeof(INPUT)));
 }
 public static string Fore() { var s = new System.Text.StringBuilder(256); GetWindowText(GetForegroundWindow(), s, 256); return s.ToString(); }
}
'@

function Clean { Get-Process AppHub -EA 0 | ForEach-Object { try { $_.Kill() } catch {} }; Start-Sleep -Milliseconds 600 }
function StartHub { param([string[]]$a = @())
  $sw = [System.Diagnostics.Stopwatch]::StartNew()
  Start-Process -FilePath $Exe -ArgumentList $a | Out-Null
  $deadline = (Get-Date).AddSeconds(15)
  while ((Get-Date) -lt $deadline) {
    $q = Get-Process AppHub -EA 0 | Select-Object -First 1
    if ($q -and $q.Threads.Count -gt 8) { break }
    Start-Sleep -Milliseconds 100
  }
  $sw.Stop()
  return $sw.ElapsedMilliseconds
}
function Hotkey([ushort]$mod, [ushort]$vk) {
  [Inp]::K($mod, $false); Start-Sleep -Milliseconds 100
  [Inp]::K($vk, $false);  Start-Sleep -Milliseconds 100
  [Inp]::K($vk, $true);   Start-Sleep -Milliseconds 100
  [Inp]::K($mod, $true)
}
function Types([string]$text) {
  foreach ($ch in $text.ToCharArray()) {
    $vk = [int][char]([string]$ch).ToUpperInvariant()
    [Inp]::keybd_event([byte]$vk, 0, 0, [IntPtr]::Zero)
    [Inp]::keybd_event([byte]$vk, 0, 2, [IntPtr]::Zero)
    Start-Sleep -Milliseconds 40
  }
}

$env:APPHUB_DATA = $Data
$entries = @(Get-Content (Join-Path $Data 'Test.group') | Where-Object { $_ -match "`t" })
"group Test has $($entries.Count) entries"
$firstName = ($entries[0] -split "`t")[0]
$firstTarget = ($entries[0] -split "`t")[1]
"first entry: '$firstName' -> $firstTarget"

''
'=== T1 startup + hotkey ==='
Clean
$ms = StartHub
"startup: process responsive after $ms ms"
$p = Get-Process AppHub -EA 0 | Select-Object -First 1
$search = [H]::Find($p.Id, 'App Search')
'search window exists after start: {0}, visible: {1}' -f ($search -ne [IntPtr]::Zero), ($search -ne [IntPtr]::Zero -and [Inp]::IsWindowVisible($search))
$hk = (Get-Content (Join-Path $Data 'hotkey.txt') -Raw).Trim()
"registered hotkey: $hk"
$vk = [int][char]($hk.Substring($hk.Length - 1))
$sw = [System.Diagnostics.Stopwatch]::StartNew()
Hotkey 0x11 $vk          # Ctrl+Alt+<key>
$shown = $false
for ($i = 0; $i -lt 40; $i++) {
  if ([Inp]::IsWindowVisible($search)) { $shown = $true; break }
  Start-Sleep -Milliseconds 25
}
$sw.Stop()
'hotkey opened search: {0} after {1} ms' -f $shown, $sw.ElapsedMilliseconds
'screen shot: ' + [H]::Shot($search, (Join-Path $Evidence 't1_search_open.png'))
'foreground window: ' + [Inp]::Fore()

''
'=== T2 type + Enter launches the first match ==='
$before = @(Get-Process notepad -EA 0).Count
Types 'Note'
Start-Sleep -Milliseconds 400
[Inp]::K(0x0D, $false); Start-Sleep -Milliseconds 60; [Inp]::K(0x0D, $true)
Start-Sleep -Seconds 3
$after = @(Get-Process notepad -EA 0).Count
'notepad processes before={0} after={1} -> launched: {2}' -f $before, $after, ($after -gt $before)
'search window visible after Enter: {0}' -f [Inp]::IsWindowVisible($search)

''
'=== T3 Esc closes the search window ==='
Hotkey 0x11 $vk
Start-Sleep -Milliseconds 300
'search reopened: {0}' -f [Inp]::IsWindowVisible($search)
[Inp]::K(0x1B, $false); Start-Sleep -Milliseconds 60; [Inp]::K(0x1B, $true)
Start-Sleep -Milliseconds 500
'search visible after Esc: {0}' -f [Inp]::IsWindowVisible($search)

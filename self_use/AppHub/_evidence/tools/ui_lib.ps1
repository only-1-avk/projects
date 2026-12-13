Add-Type -AssemblyName System.Drawing
Add-Type -AssemblyName System.Windows.Forms
if (-not ('H' -as [type])) {
Add-Type -ReferencedAssemblies 'System.Drawing','System.Windows.Forms' -TypeDefinition @'
using System;using System.Text;using System.Drawing;using System.Drawing.Imaging;
using System.Runtime.InteropServices;using System.Collections.Generic;
public class H {
 [DllImport("user32.dll")] public static extern bool EnumWindows(EnumProc p, IntPtr l);
 public delegate bool EnumProc(IntPtr h, IntPtr l);
 [DllImport("user32.dll", CharSet=CharSet.Unicode)] public static extern int GetWindowText(IntPtr h, StringBuilder s, int m);
 [DllImport("user32.dll", CharSet=CharSet.Unicode)] public static extern int GetClassName(IntPtr h, StringBuilder s, int m);
 [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr h, out uint p);
 [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr h);
 [DllImport("user32.dll")] public static extern bool IsIconic(IntPtr h);
 [DllImport("user32.dll")] public static extern int GetWindowLong(IntPtr h, int i);
 [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out RECT r);
 [DllImport("user32.dll")] public static extern bool PrintWindow(IntPtr h, IntPtr dc, uint f);
 [DllImport("dwmapi.dll")] public static extern int DwmGetWindowAttribute(IntPtr h, int a, out RECT r, int s);
 public struct RECT { public int L, T, R, B; }
 public static string Text(IntPtr h) { var s = new StringBuilder(512); GetWindowText(h, s, 512); return s.ToString(); }
 public static string Cls(IntPtr h) { var s = new StringBuilder(256); GetClassName(h, s, 256); return s.ToString(); }
 public static List<IntPtr> Owned(uint pid) {
   var r = new List<IntPtr>();
   EnumWindows((h,l) => { uint p; GetWindowThreadProcessId(h, out p); if (p==pid) r.Add(h); return true; }, IntPtr.Zero);
   return r;
 }
 public static IntPtr Find(uint pid, string title) {
   foreach (IntPtr h in Owned(pid)) if (Text(h) == title) return h;
   return IntPtr.Zero;
 }
 public static string Desc(uint pid) {
   var sb = new StringBuilder();
   foreach (IntPtr h in Owned(pid)) {
     RECT r; GetWindowRect(h, out r);
     sb.AppendLine(string.Format("h=0x{0:X} vis={1} icon={2} cls={3} title='{4}' ex=0x{5:X} rect=({6},{7})-({8},{9})",
        h.ToInt64(), IsWindowVisible(h), IsIconic(h), Cls(h), Text(h), GetWindowLong(h,-20), r.L, r.T, r.R, r.B));
   }
   return sb.ToString();
 }
 public static string Shot(IntPtr h, string path) {
   RECT r;
   DwmGetWindowAttribute(h, 9, out r, 16);
   if (r.R - r.L <= 0) GetWindowRect(h, out r);
   int w = r.R - r.L, hh = r.B - r.T;
   if (w <= 0 || hh <= 0) return "empty rect";
   using (var bmp = new Bitmap(w, hh, PixelFormat.Format32bppArgb)) {
     using (var g = Graphics.FromImage(bmp)) {
       IntPtr dc = g.GetHdc();
       PrintWindow(h, dc, 2);
       g.ReleaseHdc(dc);
     }
     bmp.Save(path, ImageFormat.Png);
     return path + " " + w + "x" + hh;
   }
 }
}
'@
}

function ShotScreen([string]$path) {
  Add-Type -AssemblyName System.Drawing
  $b = New-Object System.Drawing.Bitmap 2560,1440
  $g = [System.Drawing.Graphics]::FromImage($b)
  $g.CopyFromScreen(0,0,0,0,$b.Size)
  $b.Save($path)
  $g.Dispose(); $b.Dispose()
  return $path
}

# Real Win+D keystroke through SendInput (VK_LWIN down, D down, D up, WIN up).
function SendWinD {
  Add-Type -TypeDefinition @'
using System;using System.Runtime.InteropServices;
public class K {
 [StructLayout(LayoutKind.Sequential)] public struct INPUT { public uint type; public KEYBDINPUT ki; public long pad; }
 [StructLayout(LayoutKind.Sequential)] public struct KEYBDINPUT { public ushort wVk; public ushort wScan; public uint dwFlags; public uint time; public IntPtr extra; }
 [DllImport("user32.dll")] public static extern uint SendInput(uint n, INPUT[] i, int size);
 public static void Key(ushort vk, bool up) {
   var i = new INPUT(); i.type = 1; i.ki.wVk = vk;
   i.ki.dwFlags = up ? 2u : 0u;
   INPUT[] a = new INPUT[] { i };
   SendInput(1, a, Marshal.SizeOf(typeof(INPUT)));
 }
}
'@
  [K]::Key(0x5B, $false); Start-Sleep -Milliseconds 60
  [K]::Key(0x44, $false); Start-Sleep -Milliseconds 60
  [K]::Key(0x44, $true);  Start-Sleep -Milliseconds 60
  [K]::Key(0x5B, $true)
}

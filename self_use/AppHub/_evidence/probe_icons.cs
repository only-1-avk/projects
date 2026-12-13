using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;

// Probe: does SHCreateItemFromParsingName + IImageFactory return a 48px icon for
// (a) a plain exe path and (b) a Store app "shell:AppsFolder\<AUMID>" target?
class Probe
{
    [StructLayout(LayoutKind.Sequential)] struct SIZE { public int cx, cy; }
    [StructLayout(LayoutKind.Sequential)]
    struct BMI { public int size, width, height; public short planes, bits; public int compression, image, xppm, yppm, used, important; }

    [ComImport, Guid("bcc18b79-ba16-442f-80c4-8a59c30c463b"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    interface IImageFactory { [PreserveSig] int GetImage(SIZE size, int flags, out IntPtr hbm); }

    [DllImport("shell32.dll", CharSet = CharSet.Unicode, PreserveSig = false)]
    static extern void SHCreateItemFromParsingName(string path, IntPtr ctx, ref Guid riid,
        [MarshalAs(UnmanagedType.Interface)] out IImageFactory item);
    [DllImport("gdi32.dll")] static extern int GetDIBits(IntPtr dc, IntPtr hbm, int start, int lines, byte[] bits, ref BMI info, int usage);
    [DllImport("gdi32.dll")] static extern bool DeleteObject(IntPtr h);
    [DllImport("user32.dll")] static extern IntPtr GetDC(IntPtr h);
    [DllImport("user32.dll")] static extern int ReleaseDC(IntPtr h, IntPtr dc);

    static int Main(string[] args)
    {
        int ok = 0, fail = 0;
        foreach (string target in args)
        {
            string result;
            try
            {
                Guid id = typeof(IImageFactory).GUID;
                IImageFactory item;
                SHCreateItemFromParsingName(target, IntPtr.Zero, ref id, out item);
                IntPtr hbm = IntPtr.Zero, dc = IntPtr.Zero;
                try
                {
                    int hr = item.GetImage(new SIZE { cx = 48, cy = 48 }, 0, out hbm);
                    if (hr != 0) { result = "FAIL GetImage hr=0x" + hr.ToString("X8"); fail++; }
                    else
                    {
                        var info = new BMI { size = 40, width = 48, height = -48, planes = 1, bits = 32 };
                        var px = new byte[48 * 48 * 4];
                        dc = GetDC(IntPtr.Zero);
                        int lines = GetDIBits(dc, hbm, 0, 48, px, ref info, 0);
                        if (lines == 0) { result = "FAIL GetDIBits"; fail++; }
                        else
                        {
                            int opaque = 0; long sum = 0;
                            for (int i = 3; i < px.Length; i += 4) { if (px[i] > 8) opaque++; }
                            for (int i = 0; i < px.Length; i += 4) sum += px[i] + px[i + 1] + px[i + 2];
                            result = string.Format("OK {0} opaque-px, mean-brightness {1}", opaque, sum / (48 * 48 * 3));
                            ok++;
                        }
                    }
                }
                finally
                {
                    if (hbm != IntPtr.Zero) DeleteObject(hbm);
                    if (dc != IntPtr.Zero) ReleaseDC(IntPtr.Zero, dc);
                }
            }
            catch (Exception ex) { result = "FAIL " + ex.GetType().Name + ": " + ex.Message; fail++; }
            Console.WriteLine("{0,-62} {1}", target.Length > 60 ? target.Substring(0, 60) : target, result);
        }
        Console.WriteLine("\npassed {0}, failed {1}", ok, fail);
        return fail == 0 ? 0 : 1;
    }
}

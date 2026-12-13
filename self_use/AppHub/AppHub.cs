using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Text;
using System.Threading;
using System.Windows.Forms;

namespace AppHub
{
    public class App
    {
        public string Name;
        public string Target;
        public App(string name, string target) { Name = name; Target = target; }
        public override string ToString() { return Name; }
    }

    public static class Store
    {
        public static string Root
        {
            get
            {
                string custom = Environment.GetEnvironmentVariable("APPHUB_DATA");
                string dir = string.IsNullOrEmpty(custom)
                    ? Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData), "AppHub")
                    : custom;
                Directory.CreateDirectory(dir);
                return dir;
            }
        }

        public static string CleanName(string name)
        {
            foreach (char c in Path.GetInvalidFileNameChars()) name = name.Replace(c.ToString(), "");
            foreach (char c in "\\/:*?\"<>|") name = name.Replace(c.ToString(), "");
            return name.Trim().TrimEnd('.');
        }

        public static string GroupFile(string group) { return Path.Combine(Root, CleanName(group) + ".group"); }
        public static string CacheFile { get { return Path.Combine(Root, "apps.cache"); } }

        public static List<App> Load(string file)
        {
            var list = new List<App>();
            if (!File.Exists(file)) return list;
            foreach (string line in File.ReadAllLines(file, Encoding.UTF8))
            {
                string[] p = line.Split('\t');
                if (p.Length == 2 && p[0].Length > 0 && p[1].Length > 0) list.Add(new App(p[0], p[1]));
            }
            return list;
        }

        // Write to a temp file first, so a power cut cannot leave a half-written list.
        public static void Save(string file, IEnumerable<App> apps)
        {
            string tmp = file + "." + Process.GetCurrentProcess().Id + ".tmp";
            File.WriteAllLines(tmp, apps.Select(a => a.Name.Replace('\t', ' ') + "\t" + a.Target).ToArray(), Encoding.UTF8);
            if (File.Exists(file)) File.Replace(tmp, file, null);
            else File.Move(tmp, file);
        }

        // 0 starts with, 1 word initials ("vsc"), 2 contains, 3 letters in order, 4 no match
        public static int Rank(string name, string q)
        {
            if (q.Length == 0 || name.StartsWith(q, StringComparison.CurrentCultureIgnoreCase)) return 0;
            string initials = new string(name.Split(new[] { ' ', '-' }, StringSplitOptions.RemoveEmptyEntries).Select(w => w[0]).ToArray());
            if (initials.StartsWith(q, StringComparison.CurrentCultureIgnoreCase)) return 1;
            if (name.IndexOf(q, StringComparison.CurrentCultureIgnoreCase) >= 0) return 2;
            int i = 0;
            foreach (char c in name)
                if (i < q.Length && char.ToLowerInvariant(c) == char.ToLowerInvariant(q[i])) i++;
            return i == q.Length ? 3 : 4;
        }

        public static List<App> Filter(IEnumerable<App> apps, string query)
        {
            string q = query.Trim();
            return apps.Where(a => Rank(a.Name, q) < 4)
                       .OrderBy(a => Rank(a.Name, q))
                       .ThenBy(a => a.Name, StringComparer.CurrentCultureIgnoreCase)
                       .ToList();
        }
    }

    public static class Windows
    {
        static object Call(object o, string name, BindingFlags kind, params object[] args)
        {
            return o.GetType().InvokeMember(name, kind, null, o, args);
        }

        // Every app in the Start menu, including Microsoft Store apps.
        public static List<App> InstalledApps()
        {
            var list = new List<App>();
            object shell = Activator.CreateInstance(Type.GetTypeFromProgID("Shell.Application"));
            object folder = Call(shell, "NameSpace", BindingFlags.InvokeMethod, "shell:AppsFolder");
            object items = Call(folder, "Items", BindingFlags.InvokeMethod);
            int count = (int)Call(items, "Count", BindingFlags.GetProperty);
            for (int i = 0; i < count; i++)
            {
                object item = Call(items, "Item", BindingFlags.InvokeMethod, i);
                string name = (string)Call(item, "Name", BindingFlags.GetProperty);
                string id = (string)Call(item, "Path", BindingFlags.GetProperty);
                list.Add(new App(name, "shell:AppsFolder\\" + id));
            }
            return list;
        }


        public static void Launch(string target)
        {
            // Off the UI thread, so the window hides at once even if Windows is slow.
            var t = new Thread(() =>
            {
                try { Process.Start(new ProcessStartInfo(target) { UseShellExecute = true }); }
                catch (Exception ex) { MessageBox.Show("Could not open: " + ex.Message, "App Hub"); }
            });
            t.SetApartmentState(ApartmentState.STA);
            t.Start();
        }
    }

    public static class Native
    {
        [DllImport("user32.dll")] public static extern bool RegisterHotKey(IntPtr h, int id, uint mod, uint key);
        [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
        [DllImport("user32.dll")] public static extern bool SetProcessDPIAware();
        [DllImport("user32.dll")] public static extern bool AllowSetForegroundWindow(int pid);
        [DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern uint RegisterWindowMessage(string s);
        [DllImport("user32.dll")] public static extern bool PostMessage(IntPtr h, uint msg, IntPtr w, IntPtr l);
        [DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern IntPtr FindWindow(string cls, string title);
        [DllImport("user32.dll", EntryPoint = "SetWindowLong")] static extern int SetLong32(IntPtr h, int i, int v);
        [DllImport("user32.dll", EntryPoint = "SetWindowLongPtr")] static extern IntPtr SetLong64(IntPtr h, int i, IntPtr v);
        [DllImport("user32.dll")] public static extern bool ReleaseCapture();
        [DllImport("user32.dll")] public static extern IntPtr SendMessage(IntPtr h, int msg, IntPtr w, IntPtr l);
        [DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern IntPtr SendMessage(IntPtr h, int msg, IntPtr w, string l);
        [DllImport("dwmapi.dll")] static extern int DwmSetWindowAttribute(IntPtr h, int attr, ref int v, int size);
        [DllImport("uxtheme.dll", CharSet = CharSet.Unicode)] static extern int SetWindowTheme(IntPtr h, string app, string id);

        public static void Try(Action a) { try { a(); } catch (DllNotFoundException) { } catch (EntryPointNotFoundException) { } }
        public static void Round(IntPtr h) { Try(() => { int round = 2; DwmSetWindowAttribute(h, 33, ref round, 4); }); }
        public static void DarkScroll(IntPtr h) { Try(() => SetWindowTheme(h, "DarkMode_Explorer", null)); }

        // Owning a widget by the desktop keeps it visible after Win+D.
        public static void PinToDesktop(IntPtr h)
        {
            Try(() =>
            {
                IntPtr desk = FindWindow("Progman", null);
                if (desk == IntPtr.Zero) return;
                if (IntPtr.Size == 8) SetLong64(h, -8, desk); else SetLong32(h, -8, desk.ToInt32());
            });
        }
    }

    // Real app icons with transparency, loaded once in the background and then kept.
    public static class Icons
    {
        [StructLayout(LayoutKind.Sequential)] struct SIZE { public int cx, cy; }
        [StructLayout(LayoutKind.Sequential)]
        struct BMI { public int size, width, height; public short planes, bits; public int compression, image, xppm, yppm, used, important; }
        [ComImport, Guid("bcc18b79-ba16-442f-80c4-8a59c30c463b"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
        interface IImageFactory { [PreserveSig] int GetImage(SIZE size, int flags, out IntPtr hbm); }
        [DllImport("shell32.dll", CharSet = CharSet.Unicode, PreserveSig = false)]
        static extern void SHCreateItemFromParsingName(string path, IntPtr ctx, ref Guid riid, [MarshalAs(UnmanagedType.Interface)] out IImageFactory item);
        [DllImport("gdi32.dll")] static extern int GetDIBits(IntPtr dc, IntPtr hbm, int start, int lines, byte[] bits, ref BMI info, int usage);
        [DllImport("gdi32.dll")] static extern bool DeleteObject(IntPtr h);
        [DllImport("user32.dll")] static extern IntPtr GetDC(IntPtr h);
        [DllImport("user32.dll")] static extern int ReleaseDC(IntPtr h, IntPtr dc);

        static readonly Dictionary<string, Bitmap> cache = new Dictionary<string, Bitmap>();
        static readonly Queue<string> queue = new Queue<string>();
        static readonly AutoResetEvent wake = new AutoResetEvent(false);
        static Thread worker;
        public static Action Loaded;

        public static Bitmap Get(string target)
        {
            lock (cache)
            {
                Bitmap b;
                if (cache.TryGetValue(target, out b)) return b;
                cache[target] = null;
                queue.Enqueue(target);
                if (worker == null)
                {
                    worker = new Thread(Work) { IsBackground = true };
                    worker.SetApartmentState(ApartmentState.STA);
                    worker.Start();
                }
            }
            wake.Set();
            return null;
        }

        static void Work()
        {
            while (true)
            {
                wake.WaitOne();
                while (true)
                {
                    string next;
                    lock (cache) { if (queue.Count == 0) break; next = queue.Dequeue(); }
                    try
                    {
                        Bitmap b = Read(next);
                        lock (cache) cache[next] = b;
                        if (Loaded != null) Loaded();
                    }
                    catch (Exception) { }   // no icon: a letter tile is drawn instead
                }
            }
        }

        static Bitmap Read(string target)
        {
            Guid id = typeof(IImageFactory).GUID;
            IImageFactory item;
            SHCreateItemFromParsingName(target, IntPtr.Zero, ref id, out item);
            IntPtr hbm = IntPtr.Zero, dc = IntPtr.Zero;
            try
            {
                if (item.GetImage(new SIZE { cx = 48, cy = 48 }, 0, out hbm) != 0) return null;
                var info = new BMI { size = 40, width = 48, height = -48, planes = 1, bits = 32 };
                var pixels = new byte[48 * 48 * 4];
                dc = GetDC(IntPtr.Zero);
                if (GetDIBits(dc, hbm, 0, 48, pixels, ref info, 0) == 0) return null;
                var bmp = new Bitmap(48, 48, PixelFormat.Format32bppPArgb);
                var data = bmp.LockBits(new Rectangle(0, 0, 48, 48), ImageLockMode.WriteOnly, PixelFormat.Format32bppPArgb);
                Marshal.Copy(pixels, 0, data.Scan0, pixels.Length);
                bmp.UnlockBits(data);
                return bmp;
            }
            finally
            {
                if (hbm != IntPtr.Zero) DeleteObject(hbm);
                if (dc != IntPtr.Zero) ReleaseDC(IntPtr.Zero, dc);
                Marshal.ReleaseComObject(item);
            }
        }
    }

    public static class Theme
    {
        public static float Scale = 1f;
        public static int S(int v) { return (int)(v * Scale); }
        public static readonly Color Back = Color.Black;
        public static readonly Color Field = Color.FromArgb(18, 18, 20);
        public static readonly Color Select = Color.FromArgb(32, 32, 38);
        public static readonly Color Line = Color.FromArgb(38, 38, 44);
        public static readonly Color Text = Color.FromArgb(240, 240, 245);
        public static readonly Color Dim = Color.FromArgb(130, 130, 140);
        public static readonly Color Accent = Color.FromArgb(120, 140, 255);

        public static GraphicsPath Rounded(Rectangle r, int radius)
        {
            var p = new GraphicsPath();
            int d = radius * 2;
            p.AddArc(r.X, r.Y, d, d, 180, 90);
            p.AddArc(r.Right - d, r.Y, d, d, 270, 90);
            p.AddArc(r.Right - d, r.Bottom - d, d, d, 0, 90);
            p.AddArc(r.X, r.Bottom - d, d, d, 90, 90);
            p.CloseFigure();
            return p;
        }
    }

    public class AppList : ListBox
    {
        readonly Font letter = new Font("Segoe UI Semibold", 11f);

        public AppList()
        {
            DrawMode = DrawMode.OwnerDrawFixed;
            BorderStyle = BorderStyle.None;
            BackColor = Theme.Back;
            IntegralHeight = false;
            ItemHeight = Theme.S(44);
            Dock = DockStyle.Fill;
            HandleCreated += (s, e) => Native.DarkScroll(Handle);
        }

        public void Show(IEnumerable<App> apps)
        {
            BeginUpdate();
            Items.Clear();
            foreach (App a in apps) Items.Add(a);
            EndUpdate();
        }

        protected override void OnDrawItem(DrawItemEventArgs e)
        {
            using (var back = new SolidBrush(Theme.Back)) e.Graphics.FillRectangle(back, e.Bounds);
            if (e.Index < 0 || e.Index >= Items.Count) return;
            var a = (App)Items[e.Index];
            var g = e.Graphics;
            g.SmoothingMode = SmoothingMode.AntiAlias;
            g.InterpolationMode = InterpolationMode.HighQualityBicubic;
            var row = new Rectangle(e.Bounds.X + Theme.S(2), e.Bounds.Y + Theme.S(2), e.Bounds.Width - Theme.S(4), e.Bounds.Height - Theme.S(4));
            if ((e.State & DrawItemState.Selected) != 0)
                using (var path = Theme.Rounded(row, Theme.S(8)))
                using (var fill = new SolidBrush(Theme.Select)) g.FillPath(fill, path);
            var box = new Rectangle(row.X + Theme.S(10), row.Y + Theme.S(6), Theme.S(28), Theme.S(28));
            Bitmap icon = Icons.Get(a.Target);
            if (icon != null) g.DrawImage(icon, box);
            else
            {
                using (var path = Theme.Rounded(box, Theme.S(7)))
                using (var fill = new SolidBrush(Theme.Line)) g.FillPath(fill, path);
                TextRenderer.DrawText(g, a.Name.Substring(0, 1).ToUpper(), letter, box, Theme.Accent, TextFormatFlags.HorizontalCenter | TextFormatFlags.VerticalCenter);
            }
            var text = new Rectangle(box.Right + Theme.S(12), row.Y, row.Right - box.Right - Theme.S(16), row.Height);
            TextRenderer.DrawText(g, a.Name, Font, text, Theme.Text, TextFormatFlags.VerticalCenter | TextFormatFlags.EndEllipsis | TextFormatFlags.NoPrefix);
        }
    }

    // Created once and only hidden afterwards, which is why it appears instantly.
    public class SearchWindow : Form
    {
        readonly TextBox box = new TextBox();
        readonly AppList list = new AppList();
        List<App> apps = new List<App>();
        Action<App> pick;

        public SearchWindow()
        {
            Text = "App Search";
            FormBorderStyle = FormBorderStyle.None;
            ShowInTaskbar = false;
            TopMost = true;
            KeyPreview = true;
            BackColor = Theme.Line;
            Padding = new Padding(1);
            Font = new Font("Segoe UI", 11f);
            ClientSize = new Size(Theme.S(620), Theme.S(440));

            var body = new Panel { Dock = DockStyle.Fill, BackColor = Theme.Back, Padding = new Padding(Theme.S(10)) };
            var top = new Panel { Dock = DockStyle.Top, Height = Theme.S(60), BackColor = Theme.Back, Padding = new Padding(0, 0, 0, Theme.S(8)) };
            var field = new Panel { Dock = DockStyle.Fill, BackColor = Theme.Field, Padding = new Padding(Theme.S(14), Theme.S(12), Theme.S(14), 0) };
            box.Dock = DockStyle.Top;
            box.BorderStyle = BorderStyle.None;
            box.BackColor = Theme.Field;
            box.ForeColor = Theme.Text;
            box.Font = new Font("Segoe UI", 15f);
            box.HandleCreated += (s, e) => Native.Try(() => Native.SendMessage(box.Handle, 0x1501, (IntPtr)1, "Search apps..."));
            field.Controls.Add(box);
            top.Controls.Add(field);
            var hint = new Label { Dock = DockStyle.Bottom, Height = Theme.S(24), ForeColor = Theme.Dim, Font = new Font("Segoe UI", 9f), Text = "Up / Down to move    Enter to open    Esc to close", TextAlign = ContentAlignment.BottomLeft };
            body.Controls.Add(list);
            body.Controls.Add(top);
            body.Controls.Add(hint);
            Controls.Add(body);

            box.TextChanged += (s, e) => Fill();
            list.MouseClick += (s, e) => { if (e.Button == MouseButtons.Left && list.IndexFromPoint(e.Location) >= 0) Choose(); };
            Deactivate += (s, e) => Hide();
            KeyDown += OnKey;
            FormClosing += (s, e) => { if (e.CloseReason == CloseReason.UserClosing) { e.Cancel = true; Hide(); } };
            HandleCreated += (s, e) => Native.Round(Handle);
        }

        public void Repaint() { list.Invalidate(); }

        public void SetApps(List<App> fresh) { apps = fresh; Fill(); }

        public void Open(Action<App> onPick)
        {
            pick = onPick;
            box.Clear();
            Fill();
            Rectangle area = Screen.FromPoint(Cursor.Position).WorkingArea;
            Location = new Point(area.X + (area.Width - Width) / 2, area.Y + area.Height / 6);
            Show();
            Native.Try(() => Native.SetForegroundWindow(Handle));
            Activate();
            box.Focus();
        }

        void Fill()
        {
            list.Show(Store.Filter(apps, box.Text));
            if (list.Items.Count > 0) list.SelectedIndex = 0;
        }

        void Choose()
        {
            var a = list.SelectedItem as App;
            if (a == null) return;
            Action<App> action = pick;
            Hide();
            if (action == null) Windows.Launch(a.Target); else action(a);
        }

        void OnKey(object s, KeyEventArgs e)
        {
            if (e.KeyCode == Keys.Escape) Hide();
            else if (e.KeyCode == Keys.Enter) Choose();
            else if (e.KeyCode == Keys.Down) { if (list.SelectedIndex < list.Items.Count - 1) list.SelectedIndex++; }
            else if (e.KeyCode == Keys.Up) { if (list.SelectedIndex > 0) list.SelectedIndex--; }
            else return;
            e.Handled = true;
            e.SuppressKeyPress = true;
        }
    }

    public class Widget : Form
    {
        public readonly string Group;
        readonly AppList list = new AppList();
        readonly Label empty = new Label();
        readonly Hub hub;

        public Widget(Hub hub, string group)
        {
            this.hub = hub;
            Group = group;
            Text = group;
            FormBorderStyle = FormBorderStyle.None;
            ShowInTaskbar = false;
            StartPosition = FormStartPosition.Manual;
            BackColor = Theme.Line;
            Padding = new Padding(1);
            Font = new Font("Segoe UI", 10.5f);
            ClientSize = new Size(Theme.S(270), Theme.S(330));
            AllowDrop = true;

            var body = new Panel { Dock = DockStyle.Fill, BackColor = Theme.Back, Padding = new Padding(Theme.S(8)) };
            var head = new Panel { Dock = DockStyle.Top, Height = Theme.S(38), Cursor = Cursors.SizeAll };
            var title = new Label { Dock = DockStyle.Fill, Text = group, UseMnemonic = false, ForeColor = Theme.Text, Font = new Font("Segoe UI Semibold", 12f), TextAlign = ContentAlignment.MiddleLeft };
            var add = new Label { Dock = DockStyle.Right, Width = Theme.S(34), Text = "+", ForeColor = Theme.Accent, Font = new Font("Segoe UI", 16f), TextAlign = ContentAlignment.MiddleCenter, Cursor = Cursors.Hand };
            head.Controls.Add(title);
            head.Controls.Add(add);
            empty.Dock = DockStyle.Fill;
            empty.ForeColor = Theme.Dim;
            empty.TextAlign = ContentAlignment.MiddleCenter;
            empty.Text = "Click + to add an app\nor drag a shortcut here";
            body.Controls.Add(list);
            body.Controls.Add(empty);
            body.Controls.Add(head);
            Controls.Add(body);

            var menu = new ContextMenuStrip();
            menu.Items.Add("Add app", null, (s, e) => AddInstalled());
            menu.Items.Add("Add file...", null, (s, e) => hub.Safe(AddFile));
            menu.Items.Add("Remove selected app", null, (s, e) => hub.Safe(RemoveSelected));
            menu.Items.Add(new ToolStripSeparator());
            menu.Items.Add("New group...", null, (s, e) => hub.NewGroup());
            menu.Items.Add("Delete this group", null, (s, e) => hub.DeleteGroup(this));
            body.ContextMenuStrip = head.ContextMenuStrip = list.ContextMenuStrip = title.ContextMenuStrip = empty.ContextMenuStrip = menu;

            add.Click += (s, e) => AddInstalled();
            MouseEventHandler drag = (s, e) =>
            {
                if (e.Button != MouseButtons.Left) return;
                Native.Try(() => { Native.ReleaseCapture(); Native.SendMessage(Handle, 0xA1, (IntPtr)2, IntPtr.Zero); });
                hub.SavePositions();
            };
            title.MouseDown += drag;
            head.MouseDown += drag;
            list.MouseUp += (s, e) =>
            {
                int i = list.IndexFromPoint(e.Location);
                if (i < 0) return;
                list.SelectedIndex = i;
                if (e.Button != MouseButtons.Left) return;
                Windows.Launch(((App)list.Items[i]).Target);
                list.ClearSelected();
            };
            list.KeyDown += (s, e) => { if (e.KeyCode == Keys.Delete) hub.Safe(RemoveSelected); };
            DragEnter += (s, e) => { if (e.Data.GetDataPresent(DataFormats.FileDrop)) e.Effect = DragDropEffects.Copy; };
            DragDrop += (s, e) => hub.Safe(() =>
            {
                foreach (string f in (string[])e.Data.GetData(DataFormats.FileDrop))
                    Add(new App(Path.GetFileNameWithoutExtension(f), f));
            });
            FormClosing += (s, e) => { if (e.CloseReason == CloseReason.UserClosing) e.Cancel = true; };
            HandleCreated += (s, e) => { Native.Round(Handle); Native.PinToDesktop(Handle); };
            Reload();
        }

        protected override bool ShowWithoutActivation { get { return true; } }
        protected override CreateParams CreateParams
        {
            get { var p = base.CreateParams; p.ExStyle |= 0x80; return p; }   // not in Alt+Tab
        }

        public void Repaint() { list.Invalidate(); }

        void Reload()
        {
            list.Show(Store.Load(Store.GroupFile(Group)));
            list.Visible = list.Items.Count > 0;
            empty.Visible = !list.Visible;
        }

        void Add(App a)
        {
            var current = Store.Load(Store.GroupFile(Group));
            if (!current.Any(x => string.Equals(x.Target, a.Target, StringComparison.OrdinalIgnoreCase))) current.Add(a);
            Store.Save(Store.GroupFile(Group), current);
            Reload();
        }

        void AddInstalled() { hub.Search.Open(a => hub.Safe(() => Add(a))); }

        void AddFile()
        {
            using (var d = new OpenFileDialog { Filter = "Apps and shortcuts|*.exe;*.lnk;*.url;*.bat;*.cmd|All files|*.*", DereferenceLinks = false })
                if (d.ShowDialog(this) == DialogResult.OK)
                    Add(new App(Path.GetFileNameWithoutExtension(d.FileName), d.FileName));
        }

        void RemoveSelected()
        {
            var a = list.SelectedItem as App;
            if (a == null) return;
            var current = Store.Load(Store.GroupFile(Group));
            current.RemoveAll(x => x.Target == a.Target);
            Store.Save(Store.GroupFile(Group), current);
            Reload();
        }
    }

    // Receives the hotkey and messages. Waiting for them uses no CPU.
    class Listener : NativeWindow
    {
        public Action<Message> Received;
        public Listener() { CreateHandle(new CreateParams { Caption = "AppHubListener" }); }
        protected override void WndProc(ref Message m) { if (Received != null) Received(m); base.WndProc(ref m); }
    }

    public class Hub : ApplicationContext
    {
        public readonly SearchWindow Search = new SearchWindow();
        readonly List<Widget> widgets = new List<Widget>();
        readonly Listener listener = new Listener();
        readonly Control ui = new Control();
        readonly NotifyIcon tray = new NotifyIcon();
        DateTime scanned = DateTime.MinValue;

        string PositionFile { get { return Path.Combine(Store.Root, "widgets.pos"); } }

        public Hub(uint showMessage, bool openSearch)
        {
            ui.CreateControl();
            IntPtr force = ui.Handle;
            Icons.Loaded = () => Post(() => { Search.Repaint(); foreach (var w in widgets) w.Repaint(); });
            Search.SetApps(Store.Load(Store.CacheFile));
            Scan();

            string hotkey = null;
            Native.Try(() =>
            {
                foreach (char k in "KJQYU")
                    if (Native.RegisterHotKey(listener.Handle, 1, 0x4003, k)) { hotkey = "Ctrl+Alt+" + k; break; }
            });
            try { File.WriteAllText(Path.Combine(Store.Root, "hotkey.txt"), hotkey ?? "none"); } catch (IOException) { }

            uint taskbar = 0;
            Native.Try(() => taskbar = Native.RegisterWindowMessage("TaskbarCreated"));
            listener.Received = m =>
            {
                if (m.Msg == 0x312 || (showMessage != 0 && m.Msg == (int)showMessage)) ShowSearch();
                else if (taskbar != 0 && m.Msg == (int)taskbar) Post(BuildWidgets);   // Explorer restarted
            };

            var menu = new ContextMenuStrip();
            menu.Items.Add("Search apps (" + (hotkey ?? "no free hotkey") + ")", null, (s, e) => ShowSearch());
            menu.Items.Add("New group...", null, (s, e) => NewGroup());
            menu.Items.Add("Exit", null, (s, e) => { tray.Visible = false; ExitThread(); });
            tray.Icon = SystemIcons.Application;
            tray.Text = "App Hub - " + (hotkey ?? "click to search");
            tray.ContextMenuStrip = menu;
            tray.MouseClick += (s, e) => { if (e.Button == MouseButtons.Left) ShowSearch(); };
            tray.Visible = true;

            if (!Directory.GetFiles(Store.Root, "*.group").Any()) Store.Save(Store.GroupFile("My Apps"), new List<App>());
            BuildWidgets();
            if (openSearch) Post(ShowSearch);
        }

        void Post(Action a) { if (ui.IsHandleCreated) ui.BeginInvoke(a); }

        public void Safe(Action a)
        {
            try { a(); }
            catch (Exception ex) { MessageBox.Show(ex.Message, "App Hub"); }
        }

        void ShowSearch()
        {
            Search.Open(null);
            if ((DateTime.Now - scanned).TotalMinutes > 5) Scan();
        }

        // Reads the installed apps in the background so the window never waits.
        void Scan()
        {
            scanned = DateTime.Now;
            var t = new Thread(() =>
            {
                try
                {
                    var fresh = Windows.InstalledApps();
                    Store.Save(Store.CacheFile, fresh);
                    Post(() => Search.SetApps(fresh));
                }
                catch (Exception) { }   // keep the saved list
            });
            t.SetApartmentState(ApartmentState.STA);
            t.IsBackground = true;
            t.Start();
        }

        void BuildWidgets()
        {
            foreach (var w in widgets) w.Dispose();
            widgets.Clear();
            foreach (string file in Directory.GetFiles(Store.Root, "*.group"))
                AddWidget(Path.GetFileNameWithoutExtension(file));
        }

        void AddWidget(string group)
        {
            var w = new Widget(this, group);
            Rectangle area = Screen.PrimaryScreen.WorkingArea;
            int step = w.Width + Theme.S(16), columns = Math.Max(1, (area.Width - Theme.S(16)) / step), n = widgets.Count;
            var at = new Point(area.Right - step * (n % columns + 1), area.Top + Theme.S(16) + (n / columns) * Theme.S(60));
            if (File.Exists(PositionFile))
                foreach (string line in File.ReadAllLines(PositionFile))
                {
                    string[] p = line.Split('\t');
                    int x, y;
                    if (p.Length == 3 && p[0] == group && int.TryParse(p[1], out x) && int.TryParse(p[2], out y)) at = new Point(x, y);
                }
            // A saved spot on a monitor that is now unplugged falls back to the main screen.
            if (!Screen.AllScreens.Any(s => s.WorkingArea.IntersectsWith(new Rectangle(at, new Size(w.Width, Theme.S(38))))))
                at = new Point(area.Left + Theme.S(16), area.Top + Theme.S(16));
            w.Location = at;
            widgets.Add(w);
            w.Show();
        }

        public void SavePositions()
        {
            Safe(() => File.WriteAllLines(PositionFile, widgets.Select(w => w.Group + "\t" + w.Left + "\t" + w.Top).ToArray()));
        }

        public void NewGroup()
        {
            Safe(() =>
            {
                using (var f = new Form { Text = "New group name", ClientSize = new Size(Theme.S(300), Theme.S(90)), StartPosition = FormStartPosition.CenterScreen, FormBorderStyle = FormBorderStyle.FixedDialog, MinimizeBox = false, MaximizeBox = false, BackColor = Theme.Back, ForeColor = Theme.Text, TopMost = true })
                {
                    var t = new TextBox { Left = Theme.S(10), Top = Theme.S(12), Width = Theme.S(280), BackColor = Theme.Field, ForeColor = Theme.Text };
                    var ok = new Button { Text = "Create", Left = Theme.S(200), Top = Theme.S(50), Width = Theme.S(90), Height = Theme.S(30), FlatStyle = FlatStyle.Flat, DialogResult = DialogResult.OK };
                    f.Controls.Add(t);
                    f.Controls.Add(ok);
                    f.AcceptButton = ok;
                    if (f.ShowDialog() != DialogResult.OK) return;
                    string name = Store.CleanName(t.Text);
                    if (name.Length == 0 || File.Exists(Store.GroupFile(name))) return;
                    Store.Save(Store.GroupFile(name), new List<App>());
                    AddWidget(name);
                }
            });
        }

        public void DeleteGroup(Widget w)
        {
            if (MessageBox.Show("Delete the group \"" + w.Group + "\"? Your apps stay installed.", "App Hub", MessageBoxButtons.YesNo) != DialogResult.Yes) return;
            Safe(() =>
            {
                File.Delete(Store.GroupFile(w.Group));
                widgets.Remove(w);
                w.Dispose();
                SavePositions();
            });
        }
    }

    public static class Program
    {
        [STAThread]
        public static void Main(string[] args)
        {
            Native.Try(() => Native.SetProcessDPIAware());
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            bool search = args.Contains("--search");
            uint show = 0;
            Native.Try(() => show = Native.RegisterWindowMessage("AppHub.ShowSearch"));
            bool first;
            using (var mutex = new Mutex(true, "Local\\AppHub.Single", out first))
            {
                if (!first)
                {
                    // Already running: ask it to show search.
                    Native.Try(() => { Native.AllowSetForegroundWindow(-1); Native.PostMessage((IntPtr)0xFFFF, show, IntPtr.Zero, IntPtr.Zero); });
                    return;
                }
                Application.ThreadException += (s, e) => MessageBox.Show(e.Exception.Message, "App Hub");
                try
                {
                    using (var g = Graphics.FromHwnd(IntPtr.Zero)) Theme.Scale = g.DpiX / 96f;
                    Application.Run(new Hub(show, search));
                }
                catch (Exception ex) { MessageBox.Show(ex.Message, "App Hub"); }
            }
        }
    }
}

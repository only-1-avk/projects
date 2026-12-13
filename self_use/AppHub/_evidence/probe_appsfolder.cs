using System;
using System.Collections.Generic;
using System.Reflection;

// Probe: what does Shell.Application's shell:AppsFolder give us for items, and
// which of those targets can actually be launched?
class Probe
{
    static object Call(object o, string name, BindingFlags kind, params object[] args)
    { return o.GetType().InvokeMember(name, kind, null, o, args); }

    static void Main()
    {
        object shell = Activator.CreateInstance(Type.GetTypeFromProgID("Shell.Application"));
        object folder = Call(shell, "NameSpace", BindingFlags.InvokeMethod, "shell:AppsFolder");
        object items = Call(folder, "Items", BindingFlags.InvokeMethod);
        int count = (int)Call(items, "Count", BindingFlags.GetProperty);
        Console.WriteLine("items: " + count);

        int shown = 0;
        for (int i = 0; i < count && shown < 6; i++)
        {
            object item = Call(items, "Item", BindingFlags.InvokeMethod, i);
            string name = (string)Call(item, "Name", BindingFlags.GetProperty);
            string path = (string)Call(item, "Path", BindingFlags.GetProperty);
            string isFolder = "";
            try { isFolder = Call(item, "IsFolder", BindingFlags.GetProperty).ToString(); } catch { }
            if (path != null && path.StartsWith("::"))   // the folder-like entries
            {
                Console.WriteLine(string.Format("CLSID  name='{0}' path='{1}' isFolder={2}", name, path, isFolder));
                shown++;
            }
        }
        for (int i = 0; i < count && shown < 12; i++)
        {
            object item = Call(items, "Item", BindingFlags.InvokeMethod, i);
            string name = (string)Call(item, "Name", BindingFlags.GetProperty);
            string path = (string)Call(item, "Path", BindingFlags.GetProperty);
            if (path != null && !path.StartsWith("::"))
            {
                Console.WriteLine(string.Format("AUMID  name='{0}' path='{1}'", name, path));
                shown++;
            }
        }
    }
}

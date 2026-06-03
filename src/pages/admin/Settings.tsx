import { useEffect, useState } from "react";
import { Card, Button } from "../../components/Layout";
import { api } from "../../lib/api";

export function AdminSettings() {
  const [settings, setSettings] = useState({
    company_name: "",
    timezone: "",
    work_hours_per_day: "",
  });
  const [message, setMessage] = useState("");

  useEffect(() => {
    api<{ settings: Record<string, string> }>("/admin/settings", { role: "admin" }).then(
      (d) =>
        setSettings({
          company_name: d.settings.company_name || "",
          timezone: d.settings.timezone || "UTC",
          work_hours_per_day: d.settings.work_hours_per_day || "8",
        })
    );
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api("/admin/settings", {
        method: "PUT",
        role: "admin",
        body: JSON.stringify({ settings }),
      });
      setMessage("Settings saved successfully.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Save failed");
    }
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6">System Settings</h1>
      <Card className="p-6 max-w-lg">
        <form onSubmit={save} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Company Name</label>
            <input
              value={settings.company_name}
              onChange={(e) => setSettings({ ...settings, company_name: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Timezone</label>
            <input
              value={settings.timezone}
              onChange={(e) => setSettings({ ...settings, timezone: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Expected Work Hours/Day</label>
            <input
              type="number"
              value={settings.work_hours_per_day}
              onChange={(e) =>
                setSettings({ ...settings, work_hours_per_day: e.target.value })
              }
              className="w-full px-3 py-2 border rounded-lg"
            />
          </div>
          <Button type="submit">Save Settings</Button>
          {message && <p className="text-sm text-brand-600">{message}</p>}
        </form>
      </Card>
    </div>
  );
}

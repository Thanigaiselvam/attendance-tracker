import { useEffect, useState } from "react";
import { Card, Button } from "../../components/Layout";
import { api } from "../../lib/api";

type Employee = {
  id: number;
  email: string;
  name: string;
  hourlyRate: number;
  active: boolean;
};

export function AdminEmployees() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [form, setForm] = useState({ email: "", name: "", hourlyRate: "0", active: true });
  const [editing, setEditing] = useState<Employee | null>(null);
  const [error, setError] = useState("");

  function load() {
    api<{ employees: Employee[] }>("/admin/employees", { role: "admin" }).then((d) =>
      setEmployees(d.employees)
    );
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      if (editing) {
        await api(`/admin/employees/${editing.id}`, {
          method: "PUT",
          role: "admin",
          body: JSON.stringify({
            email: form.email,
            name: form.name,
            hourlyRate: form.hourlyRate,
            active: form.active,
          }),
        });
        setEditing(null);
      } else {
        await api("/admin/employees", {
          method: "POST",
          role: "admin",
          body: JSON.stringify(form),
        });
      }
      setForm({ email: "", name: "", hourlyRate: "0", active: true });
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed");
    }
  }

  async function remove(id: number) {
    if (!confirm("Delete this employee?")) return;
    await api(`/admin/employees/${id}`, { method: "DELETE", role: "admin" });
    load();
  }

  function startEdit(emp: Employee) {
    setEditing(emp);
    setForm({
      email: emp.email,
      name: emp.name,
      hourlyRate: String(emp.hourlyRate),
      active: emp.active,
    });
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6">Employee Management</h1>

      <Card className="p-6 mb-6">
        <h2 className="font-semibold mb-4">{editing ? "Edit Employee" : "Add Employee"}</h2>
        <form onSubmit={handleSubmit} className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <input
            placeholder="Email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="px-3 py-2 border rounded-lg"
            required
          />
          <input
            placeholder="Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="px-3 py-2 border rounded-lg"
            required
          />
          <input
            placeholder="Hourly Rate"
            type="number"
            step="0.01"
            value={form.hourlyRate}
            onChange={(e) => setForm({ ...form, hourlyRate: e.target.value })}
            className="px-3 py-2 border rounded-lg"
          />
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm({ ...form, active: e.target.checked })}
            />
            Active
          </label>
          <div className="sm:col-span-2 lg:col-span-4 flex gap-2">
            <Button type="submit">{editing ? "Update" : "Add"}</Button>
            {editing && (
              <Button type="button" variant="secondary" onClick={() => setEditing(null)}>
                Cancel
              </Button>
            )}
          </div>
        </form>
        {error && <p className="text-red-600 text-sm mt-2">{error}</p>}
      </Card>

      <Card className="p-6 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-slate-500">
              <th className="py-2 pr-4">Name</th>
              <th className="py-2 pr-4">Email</th>
              <th className="py-2 pr-4">Rate/hr</th>
              <th className="py-2 pr-4">Status</th>
              <th className="py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((e) => (
              <tr key={e.id} className="border-b border-slate-100">
                <td className="py-3 pr-4 font-medium">{e.name}</td>
                <td className="py-3 pr-4">{e.email}</td>
                <td className="py-3 pr-4">${e.hourlyRate.toFixed(2)}</td>
                <td className="py-3 pr-4">{e.active ? "Active" : "Inactive"}</td>
                <td className="py-3 flex gap-2">
                  <Button variant="secondary" onClick={() => startEdit(e)}>
                    Edit
                  </Button>
                  <Button variant="danger" onClick={() => remove(e.id)}>
                    Delete
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

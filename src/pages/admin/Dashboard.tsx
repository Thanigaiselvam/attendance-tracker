import { useEffect, useState } from "react";
import { Card, StatusBadge } from "../../components/Layout";
import { api } from "../../lib/api";

type DashboardData = {
  stats: {
    totalEmployees: number;
    activeEmployees: number;
    todaySessions: number;
    currentlyWorking: number;
  };
  liveStatus: {
    id: number;
    name: string;
    email: string;
    status: string;
    checkIn: string | null;
  }[];
};

export function AdminDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    api<DashboardData>("/admin/dashboard", { role: "admin" }).then(setData);
  }, []);

  if (!data) return <div className="p-8 text-slate-500">Loading...</div>;

  const { stats, liveStatus } = data;

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6">Dashboard Overview</h1>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Total Employees", value: stats.totalEmployees },
          { label: "Active Employees", value: stats.activeEmployees },
          { label: "Today's Sessions", value: stats.todaySessions },
          { label: "Currently Active", value: stats.currentlyWorking },
        ].map((s) => (
          <Card key={s.label} className="p-5">
            <p className="text-sm text-slate-500">{s.label}</p>
            <p className="text-3xl font-bold text-brand-700">{s.value}</p>
          </Card>
        ))}
      </div>

      <Card className="p-6">
        <h2 className="font-semibold text-lg mb-4">Live Employee Status</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-slate-500">
                <th className="py-2 pr-4">Name</th>
                <th className="py-2 pr-4">Email</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2">Check In</th>
              </tr>
            </thead>
            <tbody>
              {liveStatus.map((e) => (
                <tr key={e.id} className="border-b border-slate-100">
                  <td className="py-3 pr-4 font-medium">{e.name}</td>
                  <td className="py-3 pr-4">{e.email}</td>
                  <td className="py-3 pr-4">
                    <StatusBadge status={e.status} />
                  </td>
                  <td className="py-3">
                    {e.checkIn ? new Date(e.checkIn).toLocaleString() : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

import { useEffect, useState } from "react";
import { Card, StatusBadge } from "../../components/Layout";
import { api } from "../../lib/api";

type Session = {
  id: number;
  employeeName: string;
  email: string;
  checkIn: string;
  checkOut: string | null;
  status: string;
  workMinutes: number;
  breaks: { id: number; startTime: string; endTime: string | null }[];
};

export function AdminSessions() {
  const [sessions, setSessions] = useState<Session[]>([]);

  useEffect(() => {
    api<{ sessions: Session[] }>("/admin/sessions?limit=100", { role: "admin" }).then((d) =>
      setSessions(d.sessions)
    );
  }, []);

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6">Session Logs</h1>
      <Card className="p-6 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-slate-500">
              <th className="py-2 pr-4">Employee</th>
              <th className="py-2 pr-4">Check In</th>
              <th className="py-2 pr-4">Check Out</th>
              <th className="py-2 pr-4">Minutes</th>
              <th className="py-2 pr-4">Breaks</th>
              <th className="py-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {sessions.map((s) => (
              <tr key={s.id} className="border-b border-slate-100">
                <td className="py-3 pr-4">
                  <div className="font-medium">{s.employeeName}</div>
                  <div className="text-slate-500 text-xs">{s.email}</div>
                </td>
                <td className="py-3 pr-4">{new Date(s.checkIn).toLocaleString()}</td>
                <td className="py-3 pr-4">
                  {s.checkOut ? new Date(s.checkOut).toLocaleString() : "—"}
                </td>
                <td className="py-3 pr-4">{s.workMinutes}</td>
                <td className="py-3 pr-4">{s.breaks.length}</td>
                <td className="py-3">
                  <StatusBadge status={s.checkOut ? "completed" : s.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

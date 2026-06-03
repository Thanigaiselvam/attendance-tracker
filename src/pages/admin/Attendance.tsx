import { useEffect, useState } from "react";
import { Card, StatusBadge } from "../../components/Layout";
import { api } from "../../lib/api";

type Record = {
  id: number;
  employeeName: string;
  email: string;
  checkIn: string;
  checkOut: string | null;
  status: string;
  workFormatted: string;
  breaks: number;
};

export function AdminAttendance() {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [records, setRecords] = useState<Record[]>([]);

  useEffect(() => {
    api<{ records: Record[] }>(`/admin/attendance?date=${date}`, { role: "admin" }).then(
      (d) => setRecords(d.records)
    );
  }, [date]);

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6">Attendance Monitoring</h1>
      <div className="mb-4">
        <label className="text-sm font-medium text-slate-700 mr-2">Date</label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="px-3 py-2 border rounded-lg"
        />
      </div>
      <Card className="p-6 overflow-x-auto">
        <h2 className="font-semibold mb-4">Daily Attendance Records</h2>
        {records.length === 0 ? (
          <p className="text-slate-500 text-sm">No records for this date.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-slate-500">
                <th className="py-2 pr-4">Employee</th>
                <th className="py-2 pr-4">Check In</th>
                <th className="py-2 pr-4">Check Out</th>
                <th className="py-2 pr-4">Work Time</th>
                <th className="py-2 pr-4">Breaks</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r) => (
                <tr key={r.id} className="border-b border-slate-100">
                  <td className="py-3 pr-4">
                    <div className="font-medium">{r.employeeName}</div>
                    <div className="text-slate-500 text-xs">{r.email}</div>
                  </td>
                  <td className="py-3 pr-4">{new Date(r.checkIn).toLocaleString()}</td>
                  <td className="py-3 pr-4">
                    {r.checkOut ? new Date(r.checkOut).toLocaleString() : "—"}
                  </td>
                  <td className="py-3 pr-4 font-medium">{r.workFormatted}</td>
                  <td className="py-3 pr-4">{r.breaks}</td>
                  <td className="py-3">
                    <StatusBadge status={r.checkOut ? "completed" : r.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}

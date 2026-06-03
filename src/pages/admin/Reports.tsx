import { useEffect, useState } from "react";
import { Card } from "../../components/Layout";
import { api } from "../../lib/api";

type ReportRow = {
  employeeId: number;
  name: string;
  email: string;
  totalFormatted: string;
  totalHours: string;
  daysWorked: number;
  hourlyRate: number;
  estimatedPay: string;
};

export function AdminReports() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [report, setReport] = useState<ReportRow[]>([]);

  useEffect(() => {
    api<{ report: ReportRow[] }>(
      `/admin/reports/monthly?year=${year}&month=${month}`,
      { role: "admin" }
    ).then((d) => setReport(d.report));
  }, [year, month]);

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6">Monthly Attendance Reports</h1>
      <div className="flex gap-4 mb-6">
        <div>
          <label className="text-sm text-slate-600 block mb-1">Year</label>
          <input
            type="number"
            value={year}
            onChange={(e) => setYear(parseInt(e.target.value, 10))}
            className="px-3 py-2 border rounded-lg w-24"
          />
        </div>
        <div>
          <label className="text-sm text-slate-600 block mb-1">Month</label>
          <select
            value={month}
            onChange={(e) => setMonth(parseInt(e.target.value, 10))}
            className="px-3 py-2 border rounded-lg"
          >
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i + 1} value={i + 1}>
                {new Date(2000, i).toLocaleString("default", { month: "long" })}
              </option>
            ))}
          </select>
        </div>
      </div>
      <Card className="p-6 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-slate-500">
              <th className="py-2 pr-4">Employee</th>
              <th className="py-2 pr-4">Total Hours</th>
              <th className="py-2 pr-4">Days Worked</th>
              <th className="py-2 pr-4">Rate</th>
              <th className="py-2">Est. Pay</th>
            </tr>
          </thead>
          <tbody>
            {report.map((r) => (
              <tr key={r.employeeId} className="border-b border-slate-100">
                <td className="py-3 pr-4">
                  <div className="font-medium">{r.name}</div>
                  <div className="text-slate-500 text-xs">{r.email}</div>
                </td>
                <td className="py-3 pr-4">
                  {r.totalFormatted} ({r.totalHours}h)
                </td>
                <td className="py-3 pr-4">{r.daysWorked}</td>
                <td className="py-3 pr-4">${r.hourlyRate.toFixed(2)}</td>
                <td className="py-3 font-medium">${r.estimatedPay}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

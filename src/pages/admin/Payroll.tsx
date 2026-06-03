import { useEffect, useState } from "react";
import { Card } from "../../components/Layout";
import { api } from "../../lib/api";

type PayrollRow = {
  employeeId: number;
  name: string;
  email: string;
  hourlyRate: number;
  hoursWorked: string;
  grossPay: string;
  active: boolean;
};

export function AdminPayroll() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [payroll, setPayroll] = useState<PayrollRow[]>([]);
  const [total, setTotal] = useState("0");

  useEffect(() => {
    api<{ payroll: PayrollRow[]; totalPayroll: string }>(
      `/admin/payroll?year=${year}&month=${month}`,
      { role: "admin" }
    ).then((d) => {
      setPayroll(d.payroll);
      setTotal(d.totalPayroll);
    });
  }, [year, month]);

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-2">Payroll Summary</h1>
      <p className="text-slate-500 text-sm mb-6">
        Calculated from tracked work hours and hourly rates.
      </p>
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

      <Card className="p-4 mb-6 bg-brand-50 border-brand-100">
        <p className="text-sm text-slate-600">Total Payroll</p>
        <p className="text-3xl font-bold text-brand-700">${total}</p>
      </Card>

      <Card className="p-6 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-slate-500">
              <th className="py-2 pr-4">Employee</th>
              <th className="py-2 pr-4">Hours</th>
              <th className="py-2 pr-4">Rate/hr</th>
              <th className="py-2 pr-4">Status</th>
              <th className="py-2">Gross Pay</th>
            </tr>
          </thead>
          <tbody>
            {payroll.map((p) => (
              <tr key={p.employeeId} className="border-b border-slate-100">
                <td className="py-3 pr-4">
                  <div className="font-medium">{p.name}</div>
                  <div className="text-slate-500 text-xs">{p.email}</div>
                </td>
                <td className="py-3 pr-4">{p.hoursWorked}h</td>
                <td className="py-3 pr-4">${p.hourlyRate.toFixed(2)}</td>
                <td className="py-3 pr-4">{p.active ? "Active" : "Inactive"}</td>
                <td className="py-3 font-medium">${p.grossPay}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

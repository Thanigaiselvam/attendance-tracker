import { useEffect, useState, useCallback } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Card, Button, StatusBadge } from "../components/Layout";
import { api, clearToken, getUser } from "../lib/api";

type Status = {
  status: string;
  session: { id: number; checkIn: string; status: string; currentSessionMinutes: number } | null;
  todayMinutes: number;
  todayFormatted: string;
};

type HistoryItem = {
  id: number;
  checkIn: string;
  checkOut: string | null;
  status: string;
  workMinutes: number;
  workFormatted: string;
  breaks: number;
};

type MonthlySummary = {
  year: number;
  month: number;
  totalMinutes: number;
  totalFormatted: string;
  daysWorked: number;
  totalHours: string;
};

export function EmployeeDashboard() {
  const navigate = useNavigate();
  const user = getUser<{ name: string; email: string }>("employee");
  const [status, setStatus] = useState<Status | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [monthly, setMonthly] = useState<MonthlySummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState("");

  const refresh = useCallback(async () => {
    try {
      const [st, hist, mon] = await Promise.all([
        api<Status>("/employee/status", { role: "employee" }),
        api<{ history: HistoryItem[] }>("/employee/history?limit=10", { role: "employee" }),
        api<MonthlySummary>("/employee/summary/monthly", { role: "employee" }),
      ]);
      setStatus(st);
      setHistory(hist.history);
      setMonthly(mon);
    } catch {
      clearToken("employee");
      navigate("/employee");
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    if (!user) {
      navigate("/employee");
      return;
    }
    refresh();
    const interval = setInterval(refresh, 30000);
    return () => clearInterval(interval);
  }, [user, navigate, refresh]);

  async function action(endpoint: string, label: string) {
    setActionLoading(true);
    setMessage("");
    try {
      const res = await api<{ message: string }>(endpoint, {
        method: "POST",
        role: "employee",
      });
      setMessage(res.message || label);
      await refresh();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Action failed");
    } finally {
      setActionLoading(false);
    }
  }

  function logout() {
    clearToken("employee");
    navigate("/employee");
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-slate-500">Loading...</p>
      </div>
    );
  }

  const workStatus = status?.status || "offline";

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="font-semibold text-lg">Welcome, {user?.name}</h1>
            <p className="text-sm text-slate-500">{user?.email}</p>
          </div>
          <div className="flex items-center gap-3">
            <StatusBadge status={workStatus} />
            <Button variant="secondary" onClick={logout}>
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        {message && (
          <div className="bg-brand-50 text-brand-700 px-4 py-2 rounded-lg text-sm">{message}</div>
        )}

        <div className="grid sm:grid-cols-3 gap-4">
          <Card className="p-5">
            <p className="text-sm text-slate-500">Today&apos;s Work</p>
            <p className="text-2xl font-bold text-brand-700">{status?.todayFormatted || "0h 0m"}</p>
          </Card>
          <Card className="p-5">
            <p className="text-sm text-slate-500">This Month</p>
            <p className="text-2xl font-bold">{monthly?.totalFormatted || "0h 0m"}</p>
          </Card>
          <Card className="p-5">
            <p className="text-sm text-slate-500">Days Worked (Month)</p>
            <p className="text-2xl font-bold">{monthly?.daysWorked ?? 0}</p>
          </Card>
        </div>

        <Card className="p-6">
          <h2 className="font-semibold text-lg mb-4">Work Session Controls</h2>
          <div className="flex flex-wrap gap-3">
            {workStatus === "offline" && (
              <Button
                variant="success"
                disabled={actionLoading}
                onClick={() => action("/employee/check-in", "Checked in")}
              >
                Check In
              </Button>
            )}
            {workStatus === "working" && (
              <>
                <Button
                  variant="warning"
                  disabled={actionLoading}
                  onClick={() => action("/employee/break", "Break started")}
                >
                  Take Break
                </Button>
                <Button
                  variant="danger"
                  disabled={actionLoading}
                  onClick={() => action("/employee/logout", "Logged out")}
                >
                  Final Logout
                </Button>
              </>
            )}
            {workStatus === "on_break" && (
              <>
                <Button
                  variant="success"
                  disabled={actionLoading}
                  onClick={() => action("/employee/resume", "Resumed")}
                >
                  Resume Work
                </Button>
                <Button
                  variant="danger"
                  disabled={actionLoading}
                  onClick={() => action("/employee/logout", "Logged out")}
                >
                  Final Logout
                </Button>
              </>
            )}
          </div>
          {status?.session && (
            <p className="mt-4 text-sm text-slate-500">
              Session started: {new Date(status.session.checkIn).toLocaleString()}
            </p>
          )}
        </Card>

        <Card className="p-6">
          <h2 className="font-semibold text-lg mb-4">Attendance History</h2>
          {history.length === 0 ? (
            <p className="text-slate-500 text-sm">No attendance records yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-slate-500">
                    <th className="py-2 pr-4">Check In</th>
                    <th className="py-2 pr-4">Check Out</th>
                    <th className="py-2 pr-4">Duration</th>
                    <th className="py-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((h) => (
                    <tr key={h.id} className="border-b border-slate-100">
                      <td className="py-3 pr-4">{new Date(h.checkIn).toLocaleString()}</td>
                      <td className="py-3 pr-4">
                        {h.checkOut ? new Date(h.checkOut).toLocaleString() : "—"}
                      </td>
                      <td className="py-3 pr-4 font-medium">{h.workFormatted}</td>
                      <td className="py-3">
                        <StatusBadge status={h.checkOut ? "completed" : h.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <p className="text-center">
          <Link to="/" className="text-sm text-brand-600 hover:underline">
            Back to home
          </Link>
        </p>
      </div>
    </div>
  );
}

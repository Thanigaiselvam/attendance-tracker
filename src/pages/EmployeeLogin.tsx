import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PublicLayout, Card, Button } from "../components/Layout";
import { api, setToken, setUser } from "../lib/api";

export function EmployeeLogin() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await api<{ token: string; employee: { id: number; email: string; name: string } }>(
        "/auth/employee/login",
        { method: "POST", body: JSON.stringify({ email }) }
      );
      setToken("employee", data.token);
      setUser("employee", data.employee);
      navigate("/employee/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <PublicLayout>
      <div className="max-w-md mx-auto px-4 py-12">
        <Card className="p-8">
          <h1 className="text-2xl font-bold mb-2">Employee Login</h1>
          <p className="text-slate-500 text-sm mb-6">Sign in with your registered email address.</p>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email ID</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none"
                placeholder="you@company.com"
                required
              />
            </div>
            {error && <p className="text-red-600 text-sm">{error}</p>}
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Signing in..." : "Continue"}
            </Button>
          </form>
          <p className="mt-4 text-xs text-slate-400 text-center">
            Demo: john@heew.com, sarah@heew.com, mike@heew.com
          </p>
        </Card>
      </div>
    </PublicLayout>
  );
}

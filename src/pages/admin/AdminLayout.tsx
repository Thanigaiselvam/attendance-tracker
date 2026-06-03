import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { clearToken, getUser } from "../../lib/api";
import { useEffect } from "react";

const nav = [
  { to: "/admin/dashboard", label: "Dashboard" },
  { to: "/admin/employees", label: "Employees" },
  { to: "/admin/attendance", label: "Attendance" },
  { to: "/admin/sessions", label: "Session Logs" },
  { to: "/admin/reports", label: "Reports" },
  { to: "/admin/payroll", label: "Payroll" },
  { to: "/admin/settings", label: "Settings" },
];

export function AdminLayout() {
  const navigate = useNavigate();
  const user = getUser<{ username: string }>("admin");

  useEffect(() => {
    if (!user) navigate("/admin");
  }, [user, navigate]);

  function logout() {
    clearToken("admin");
    navigate("/admin");
  }

  if (!user) return null;

  return (
    <div className="min-h-screen flex">
      <aside className="w-56 bg-brand-900 text-white flex flex-col shrink-0">
        <div className="p-4 border-b border-brand-700">
          <div className="font-bold">HEEW Admin</div>
          <div className="text-xs text-brand-100 mt-1">{user.username}</div>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `block px-3 py-2 rounded-lg text-sm transition ${
                  isActive ? "bg-brand-600 text-white" : "text-brand-100 hover:bg-brand-800"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="p-3 border-t border-brand-700">
          <button
            onClick={logout}
            className="w-full text-left px-3 py-2 text-sm text-brand-100 hover:bg-brand-800 rounded-lg"
          >
            Sign Out
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}

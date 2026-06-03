import { Link } from "react-router-dom";

export function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-brand-600 flex items-center justify-center text-white font-bold text-sm">
              H
            </div>
            <span className="font-semibold text-lg text-brand-900">HEEW Attendance</span>
          </Link>
          <nav className="flex gap-4 text-sm">
            <Link to="/employee" className="text-slate-600 hover:text-brand-600">
              Employee
            </Link>
            <Link to="/admin" className="text-slate-600 hover:text-brand-600">
              Admin
            </Link>
          </nav>
        </div>
      </header>
      <main className="flex-1">{children}</main>
    </div>
  );
}

export function Card({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`bg-white rounded-xl border border-slate-200 shadow-sm ${className}`}>
      {children}
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    working: "bg-emerald-100 text-emerald-800",
    on_break: "bg-amber-100 text-amber-800",
    completed: "bg-slate-100 text-slate-700",
    offline: "bg-slate-100 text-slate-500",
  };
  const labels: Record<string, string> = {
    working: "Working",
    on_break: "On Break",
    completed: "Completed",
    offline: "Offline",
  };
  return (
    <span
      className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${styles[status] || styles.offline}`}
    >
      {labels[status] || status}
    </span>
  );
}

export function Button({
  children,
  variant = "primary",
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger" | "success" | "warning";
}) {
  const variants = {
    primary: "bg-brand-600 hover:bg-brand-700 text-white",
    secondary: "bg-white border border-slate-300 text-slate-700 hover:bg-slate-50",
    danger: "bg-red-600 hover:bg-red-700 text-white",
    success: "bg-emerald-600 hover:bg-emerald-700 text-white",
    warning: "bg-amber-500 hover:bg-amber-600 text-white",
  };
  return (
    <button
      className={`px-4 py-2 rounded-lg font-medium text-sm transition disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

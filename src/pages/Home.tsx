import { Link } from "react-router-dom";
import { PublicLayout, Card } from "../components/Layout";

export function Home() {
  return (
    <PublicLayout>
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h1 className="text-4xl font-bold text-brand-900 mb-4">
          HEEW Attendance Tracker
        </h1>
        <p className="text-lg text-slate-600 mb-10 max-w-2xl mx-auto">
          Employee attendance and work-hour tracking for small teams. Check in,
          manage breaks, and generate payroll-ready summaries.
        </p>
        <div className="grid sm:grid-cols-2 gap-6 max-w-xl mx-auto">
          <Link to="/employee">
            <Card className="p-8 hover:border-brand-500 hover:shadow-md transition cursor-pointer h-full">
              <div className="text-3xl mb-3">👤</div>
              <h2 className="text-xl font-semibold mb-2">Employee Portal</h2>
              <p className="text-slate-500 text-sm">
                Check in, take breaks, view your attendance history and work summaries.
              </p>
            </Card>
          </Link>
          <Link to="/admin">
            <Card className="p-8 hover:border-brand-500 hover:shadow-md transition cursor-pointer h-full">
              <div className="text-3xl mb-3">⚙️</div>
              <h2 className="text-xl font-semibold mb-2">Admin Portal</h2>
              <p className="text-slate-500 text-sm">
                Manage employees, monitor attendance, reports, and payroll.
              </p>
            </Card>
          </Link>
        </div>
      </div>
    </PublicLayout>
  );
}

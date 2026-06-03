import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Home } from "./pages/Home";
import { EmployeeLogin } from "./pages/EmployeeLogin";
import { EmployeeDashboard } from "./pages/EmployeeDashboard";
import { AdminLogin } from "./pages/AdminLogin";
import { AdminLayout } from "./pages/admin/AdminLayout";
import { AdminDashboard } from "./pages/admin/Dashboard";
import { AdminEmployees } from "./pages/admin/Employees";
import { AdminAttendance } from "./pages/admin/Attendance";
import { AdminSessions } from "./pages/admin/Sessions";
import { AdminReports } from "./pages/admin/Reports";
import { AdminPayroll } from "./pages/admin/Payroll";
import { AdminSettings } from "./pages/admin/Settings";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/employee" element={<EmployeeLogin />} />
        <Route path="/employee/dashboard" element={<EmployeeDashboard />} />
        <Route path="/admin">
          <Route index element={<AdminLogin />} />
          <Route element={<AdminLayout />}>
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="employees" element={<AdminEmployees />} />
            <Route path="attendance" element={<AdminAttendance />} />
            <Route path="sessions" element={<AdminSessions />} />
            <Route path="reports" element={<AdminReports />} />
            <Route path="payroll" element={<AdminPayroll />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

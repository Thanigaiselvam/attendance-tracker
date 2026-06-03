import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { requireAdmin } from "../middleware/auth.js";
import {
  calculateSessionMinutes,
  sumWorkMinutes,
  countDaysWorked,
  getActiveSession,
} from "../services/attendance.js";
import {
  startOfDay,
  endOfDay,
  startOfMonth,
  endOfMonth,
  formatMinutes,
} from "../utils/time.js";

export const adminRouter = Router();
adminRouter.use(requireAdmin);

adminRouter.get("/dashboard", async (_req, res) => {
  const todayStart = startOfDay(new Date());
  const todayEnd = endOfDay(new Date());

  const [employeeCount, activeEmployees, todaySessions, activeSessions] =
    await Promise.all([
      prisma.employee.count(),
      prisma.employee.count({ where: { active: true } }),
      prisma.attendanceSession.count({
        where: { checkIn: { gte: todayStart, lte: todayEnd } },
      }),
      prisma.attendanceSession.count({ where: { checkOut: null } }),
    ]);

  const employees = await prisma.employee.findMany({
    where: { active: true },
    take: 10,
  });

  const liveStatus = await Promise.all(
    employees.map(async (emp) => {
      const session = await getActiveSession(emp.id);
      return {
        id: emp.id,
        name: emp.name,
        email: emp.email,
        status: session ? session.status : "offline",
        checkIn: session?.checkIn ?? null,
      };
    })
  );

  res.json({
    stats: {
      totalEmployees: employeeCount,
      activeEmployees,
      todaySessions,
      currentlyWorking: activeSessions,
    },
    liveStatus,
  });
});

adminRouter.get("/employees", async (_req, res) => {
  const employees = await prisma.employee.findMany({
    orderBy: { name: "asc" },
  });
  res.json({ employees });
});

adminRouter.post("/employees", async (req, res) => {
  const { email, name, hourlyRate, active } = req.body;
  if (!email || !name) {
    return res.status(400).json({ error: "Email and name required" });
  }

  try {
    const employee = await prisma.employee.create({
      data: {
        email: email.toLowerCase().trim(),
        name,
        hourlyRate: parseFloat(hourlyRate) || 0,
        active: active !== false,
      },
    });
    res.status(201).json({ employee });
  } catch {
    res.status(409).json({ error: "Employee with this email already exists" });
  }
});

adminRouter.put("/employees/:id", async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const { email, name, hourlyRate, active } = req.body;

  const employee = await prisma.employee.update({
    where: { id },
    data: {
      ...(email && { email: email.toLowerCase().trim() }),
      ...(name && { name }),
      ...(hourlyRate !== undefined && { hourlyRate: parseFloat(hourlyRate) }),
      ...(active !== undefined && { active }),
    },
  });

  res.json({ employee });
});

adminRouter.delete("/employees/:id", async (req, res) => {
  const id = parseInt(req.params.id, 10);
  await prisma.employee.delete({ where: { id } });
  res.json({ message: "Employee deleted" });
});

adminRouter.get("/attendance", async (req, res) => {
  const dateStr = (req.query.date as string) || new Date().toISOString().slice(0, 10);
  const date = new Date(dateStr + "T12:00:00");
  const from = startOfDay(date);
  const to = endOfDay(date);

  const sessions = await prisma.attendanceSession.findMany({
    where: { checkIn: { gte: from, lte: to } },
    include: { employee: true, breaks: true },
    orderBy: { checkIn: "desc" },
  });

  res.json({
    date: dateStr,
    records: sessions.map((s) => ({
      id: s.id,
      employeeId: s.employeeId,
      employeeName: s.employee.name,
      email: s.employee.email,
      checkIn: s.checkIn,
      checkOut: s.checkOut,
      status: s.status,
      workMinutes: calculateSessionMinutes(s),
      workFormatted: formatMinutes(calculateSessionMinutes(s)),
      breaks: s.breaks.length,
    })),
  });
});

adminRouter.get("/sessions", async (req, res) => {
  const limit = Math.min(parseInt(String(req.query.limit || "50"), 10), 200);
  const employeeId = req.query.employeeId
    ? parseInt(String(req.query.employeeId), 10)
    : undefined;

  const sessions = await prisma.attendanceSession.findMany({
    where: employeeId ? { employeeId } : undefined,
    include: { employee: true, breaks: true },
    orderBy: { checkIn: "desc" },
    take: limit,
  });

  res.json({
    sessions: sessions.map((s) => ({
      id: s.id,
      employeeId: s.employeeId,
      employeeName: s.employee.name,
      email: s.employee.email,
      checkIn: s.checkIn,
      checkOut: s.checkOut,
      status: s.status,
      workMinutes: calculateSessionMinutes(s),
      breaks: s.breaks,
    })),
  });
});

adminRouter.get("/reports/monthly", async (req, res) => {
  const year = parseInt(String(req.query.year || new Date().getFullYear()), 10);
  const month = parseInt(String(req.query.month || new Date().getMonth() + 1), 10);
  const date = new Date(year, month - 1, 1);
  const from = startOfMonth(date);
  const to = endOfMonth(date);

  const employees = await prisma.employee.findMany({ where: { active: true } });

  const report = await Promise.all(
    employees.map(async (emp) => {
      const minutes = await sumWorkMinutes(emp.id, from, to);
      const days = await countDaysWorked(emp.id, from, to);
      return {
        employeeId: emp.id,
        name: emp.name,
        email: emp.email,
        totalMinutes: minutes,
        totalFormatted: formatMinutes(minutes),
        totalHours: (minutes / 60).toFixed(2),
        daysWorked: days,
        hourlyRate: emp.hourlyRate,
        estimatedPay: ((minutes / 60) * emp.hourlyRate).toFixed(2),
      };
    })
  );

  res.json({ year, month, report });
});

adminRouter.get("/payroll", async (req, res) => {
  const year = parseInt(String(req.query.year || new Date().getFullYear()), 10);
  const month = parseInt(String(req.query.month || new Date().getMonth() + 1), 10);
  const date = new Date(year, month - 1, 1);
  const from = startOfMonth(date);
  const to = endOfMonth(date);

  const employees = await prisma.employee.findMany();

  const payroll = await Promise.all(
    employees.map(async (emp) => {
      const minutes = await sumWorkMinutes(emp.id, from, to);
      const hours = minutes / 60;
      const grossPay = hours * emp.hourlyRate;
      return {
        employeeId: emp.id,
        name: emp.name,
        email: emp.email,
        hourlyRate: emp.hourlyRate,
        hoursWorked: hours.toFixed(2),
        grossPay: grossPay.toFixed(2),
        active: emp.active,
      };
    })
  );

  const totalPayroll = payroll.reduce((s, p) => s + parseFloat(p.grossPay), 0);

  res.json({
    year,
    month,
    payroll,
    totalPayroll: totalPayroll.toFixed(2),
  });
});

adminRouter.get("/settings", async (_req, res) => {
  const settings = await prisma.systemSetting.findMany();
  const map: Record<string, string> = {};
  for (const s of settings) map[s.key] = s.value;
  res.json({ settings: map });
});

adminRouter.put("/settings", async (req, res) => {
  const { settings } = req.body as { settings: Record<string, string> };
  if (!settings || typeof settings !== "object") {
    return res.status(400).json({ error: "Settings object required" });
  }

  for (const [key, value] of Object.entries(settings)) {
    await prisma.systemSetting.upsert({
      where: { key },
      create: { key, value: String(value) },
      update: { value: String(value) },
    });
  }

  res.json({ message: "Settings updated" });
});

adminRouter.get("/employees/:id/hours", async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const year = parseInt(String(req.query.year || new Date().getFullYear()), 10);
  const month = parseInt(String(req.query.month || new Date().getMonth() + 1), 10);
  const date = new Date(year, month - 1, 1);

  const employee = await prisma.employee.findUnique({ where: { id } });
  if (!employee) return res.status(404).json({ error: "Employee not found" });

  const from = startOfMonth(date);
  const to = endOfMonth(date);
  const minutes = await sumWorkMinutes(id, from, to);
  const daysWorked = await countDaysWorked(id, from, to);

  res.json({
    employee,
    year,
    month,
    totalMinutes: minutes,
    totalFormatted: formatMinutes(minutes),
    daysWorked,
    estimatedPay: ((minutes / 60) * employee.hourlyRate).toFixed(2),
  });
});

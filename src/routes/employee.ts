import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { requireEmployee } from "../middleware/auth.js";
import {
  getActiveSession,
  calculateSessionMinutes,
  getSessionsInRange,
  sumWorkMinutes,
  countDaysWorked,
} from "../services/attendance.js";
import {
  startOfDay,
  endOfDay,
  startOfMonth,
  endOfMonth,
  formatMinutes,
  toDateKey,
} from "../utils/time.js";

export const employeeRouter = Router();
employeeRouter.use(requireEmployee);

employeeRouter.get("/status", async (req, res) => {
  const { employeeId } = (req as typeof req & { employee: { employeeId: number } }).employee;
  const session = await getActiveSession(employeeId);

  if (!session) {
    return res.json({
      status: "offline",
      session: null,
      todayMinutes: 0,
      todayFormatted: "0h 0m",
    });
  }

  const todayStart = startOfDay(new Date());
  const todayEnd = endOfDay(new Date());
  const todayMinutes = await sumWorkMinutes(employeeId, todayStart, todayEnd);

  res.json({
    status: session.status,
    session: {
      id: session.id,
      checkIn: session.checkIn,
      status: session.status,
      currentSessionMinutes: calculateSessionMinutes(session),
    },
    todayMinutes,
    todayFormatted: formatMinutes(todayMinutes),
  });
});

employeeRouter.post("/check-in", async (req, res) => {
  const { employeeId } = (req as typeof req & { employee: { employeeId: number } }).employee;
  const existing = await getActiveSession(employeeId);
  if (existing) {
    return res.status(400).json({ error: "Already checked in. End current session first." });
  }

  const session = await prisma.attendanceSession.create({
    data: {
      employeeId,
      checkIn: new Date(),
      status: "working",
    },
  });

  res.json({ message: "Checked in successfully", session });
});

employeeRouter.post("/break", async (req, res) => {
  const { employeeId } = (req as typeof req & { employee: { employeeId: number } }).employee;
  const session = await getActiveSession(employeeId);
  if (!session) {
    return res.status(400).json({ error: "No active session. Check in first." });
  }
  if (session.status === "on_break") {
    return res.status(400).json({ error: "Already on break" });
  }

  await prisma.$transaction([
    prisma.break.create({
      data: { sessionId: session.id, startTime: new Date() },
    }),
    prisma.attendanceSession.update({
      where: { id: session.id },
      data: { status: "on_break" },
    }),
  ]);

  res.json({ message: "Break started" });
});

employeeRouter.post("/resume", async (req, res) => {
  const { employeeId } = (req as typeof req & { employee: { employeeId: number } }).employee;
  const session = await getActiveSession(employeeId);
  if (!session || session.status !== "on_break") {
    return res.status(400).json({ error: "Not currently on break" });
  }

  const openBreak = session.breaks.find((b) => !b.endTime);
  if (!openBreak) {
    return res.status(400).json({ error: "No open break found" });
  }

  await prisma.$transaction([
    prisma.break.update({
      where: { id: openBreak.id },
      data: { endTime: new Date() },
    }),
    prisma.attendanceSession.update({
      where: { id: session.id },
      data: { status: "working" },
    }),
  ]);

  res.json({ message: "Work resumed" });
});

employeeRouter.post("/logout", async (req, res) => {
  const { employeeId } = (req as typeof req & { employee: { employeeId: number } }).employee;
  const session = await getActiveSession(employeeId);
  if (!session) {
    return res.status(400).json({ error: "No active session" });
  }

  const now = new Date();
  const updates: Promise<unknown>[] = [
    prisma.attendanceSession.update({
      where: { id: session.id },
      data: { checkOut: now, status: "completed" },
    }),
  ];

  const openBreak = session.breaks.find((b) => !b.endTime);
  if (openBreak) {
    updates.push(
      prisma.break.update({
        where: { id: openBreak.id },
        data: { endTime: now },
      })
    );
  }

  await prisma.$transaction(updates);

  const completed = await prisma.attendanceSession.findUnique({
    where: { id: session.id },
    include: { breaks: true },
  });

  const workMinutes = completed ? calculateSessionMinutes(completed) : 0;

  res.json({
    message: "Logged out successfully",
    workMinutes,
    workFormatted: formatMinutes(workMinutes),
  });
});

employeeRouter.get("/history", async (req, res) => {
  const { employeeId } = (req as typeof req & { employee: { employeeId: number } }).employee;
  const limit = Math.min(parseInt(String(req.query.limit || "30"), 10), 100);

  const sessions = await prisma.attendanceSession.findMany({
    where: { employeeId },
    include: { breaks: true },
    orderBy: { checkIn: "desc" },
    take: limit,
  });

  res.json({
    history: sessions.map((s) => ({
      id: s.id,
      checkIn: s.checkIn,
      checkOut: s.checkOut,
      status: s.status,
      workMinutes: calculateSessionMinutes(s),
      workFormatted: formatMinutes(calculateSessionMinutes(s)),
      breaks: s.breaks.length,
    })),
  });
});

employeeRouter.get("/summary/daily", async (req, res) => {
  const { employeeId } = (req as typeof req & { employee: { employeeId: number } }).employee;
  const dateStr = (req.query.date as string) || toDateKey(new Date());
  const date = new Date(dateStr + "T12:00:00");

  const minutes = await sumWorkMinutes(employeeId, startOfDay(date), endOfDay(date));
  const sessions = await getSessionsInRange(
    employeeId,
    startOfDay(date),
    endOfDay(date)
  );

  res.json({
    date: dateStr,
    totalMinutes: minutes,
    totalFormatted: formatMinutes(minutes),
    sessionsCount: sessions.length,
  });
});

employeeRouter.get("/summary/monthly", async (req, res) => {
  const { employeeId } = (req as typeof req & { employee: { employeeId: number } }).employee;
  const year = parseInt(String(req.query.year || new Date().getFullYear()), 10);
  const month = parseInt(String(req.query.month || new Date().getMonth() + 1), 10);
  const date = new Date(year, month - 1, 1);

  const from = startOfMonth(date);
  const to = endOfMonth(date);
  const minutes = await sumWorkMinutes(employeeId, from, to);
  const daysWorked = await countDaysWorked(employeeId, from, to);

  res.json({
    year,
    month,
    totalMinutes: minutes,
    totalFormatted: formatMinutes(minutes),
    daysWorked,
    totalHours: (minutes / 60).toFixed(2),
  });
});

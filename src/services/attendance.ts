import { prisma } from "../lib/prisma.js";
import { diffMinutes } from "../utils/time.js";

export type SessionWithBreaks = {
  id: number;
  employeeId: number;
  checkIn: Date;
  checkOut: Date | null;
  status: string;
  breaks: { id: number; startTime: Date; endTime: Date | null }[];
};

export async function getActiveSession(employeeId: number) {
  return prisma.attendanceSession.findFirst({
    where: {
      employeeId,
      checkOut: null,
    },
    include: { breaks: true },
    orderBy: { checkIn: "desc" },
  });
}

export function calculateSessionMinutes(
  session: SessionWithBreaks,
  asOf: Date = new Date()
): number {
  const end = session.checkOut ?? asOf;
  let total = diffMinutes(session.checkIn, end);

  for (const brk of session.breaks) {
    const breakEnd = brk.endTime ?? (session.status === "on_break" ? asOf : brk.startTime);
    if (brk.endTime || session.status === "on_break") {
      total -= diffMinutes(brk.startTime, breakEnd);
    }
  }

  return Math.max(0, total);
}

export async function getSessionsInRange(
  employeeId: number,
  from: Date,
  to: Date
) {
  return prisma.attendanceSession.findMany({
    where: {
      employeeId,
      checkIn: { gte: from, lte: to },
    },
    include: { breaks: true },
    orderBy: { checkIn: "desc" },
  });
}

export async function sumWorkMinutes(
  employeeId: number,
  from: Date,
  to: Date
): Promise<number> {
  const sessions = await getSessionsInRange(employeeId, from, to);
  return sessions.reduce(
    (sum, s) => sum + calculateSessionMinutes(s as SessionWithBreaks),
    0
  );
}

export async function countDaysWorked(
  employeeId: number,
  from: Date,
  to: Date
): Promise<number> {
  const sessions = await getSessionsInRange(employeeId, from, to);
  const days = new Set(
    sessions.map((s) => s.checkIn.toISOString().slice(0, 10))
  );
  return days.size;
}

import { Router } from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma.js";
import { signToken } from "../middleware/auth.js";

export const authRouter = Router();

authRouter.post("/admin/login", async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: "Username and password required" });
  }

  const admin = await prisma.admin.findUnique({ where: { username } });
  if (!admin || !(await bcrypt.compare(password, admin.passwordHash))) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const token = signToken({
    role: "admin",
    adminId: admin.id,
    username: admin.username,
  });

  res.json({ token, username: admin.username });
});

authRouter.post("/employee/login", async (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ error: "Email required" });
  }

  const employee = await prisma.employee.findUnique({
    where: { email: email.toLowerCase().trim() },
  });

  if (!employee || !employee.active) {
    return res.status(404).json({ error: "Employee not found or inactive" });
  }

  const token = signToken({
    role: "employee",
    employeeId: employee.id,
    email: employee.email,
    name: employee.name,
  });

  res.json({
    token,
    employee: {
      id: employee.id,
      email: employee.email,
      name: employee.name,
    },
  });
});

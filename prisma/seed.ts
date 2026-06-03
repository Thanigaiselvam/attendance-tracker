import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("admin123", 10);

  await prisma.admin.upsert({
    where: { username: "admin" },
    create: { username: "admin", passwordHash },
    update: { passwordHash },
  });

  const employees = [
    { email: "john@heew.com", name: "John Smith", hourlyRate: 25 },
    { email: "sarah@heew.com", name: "Sarah Johnson", hourlyRate: 30 },
    { email: "mike@heew.com", name: "Mike Davis", hourlyRate: 22 },
  ];

  for (const emp of employees) {
    await prisma.employee.upsert({
      where: { email: emp.email },
      create: emp,
      update: { name: emp.name, hourlyRate: emp.hourlyRate, active: true },
    });
  }

  await prisma.systemSetting.upsert({
    where: { key: "company_name" },
    create: { key: "company_name", value: "HEEW" },
    update: {},
  });

  await prisma.systemSetting.upsert({
    where: { key: "timezone" },
    create: { key: "timezone", value: "UTC" },
    update: {},
  });

  await prisma.systemSetting.upsert({
    where: { key: "work_hours_per_day" },
    create: { key: "work_hours_per_day", value: "8" },
    update: {},
  });

  console.log("Seed completed.");
  console.log("Admin login: admin / admin123");
  console.log("Employee emails: john@heew.com, sarah@heew.com, mike@heew.com");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());

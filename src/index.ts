import "dotenv/config";
import express from "express";
import cors from "cors";
import { authRouter } from "./routes/auth.js";
import { employeeRouter } from "./routes/employee.js";
import { adminRouter } from "./routes/admin.js";

const app = express();
const PORT = parseInt(process.env.PORT || "3001", 10);

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", app: "HEEW Attendance Tracker" });
});

app.use("/api/auth", authRouter);
app.use("/api/employee", employeeRouter);
app.use("/api/admin", adminRouter);

app.listen(PORT, () => {
  console.log(`HEEW Attendance API running on http://localhost:${PORT}`);
});

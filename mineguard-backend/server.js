const express = require("express");
const cors = require("cors");
const sequelize = require("./config/db");
require("dotenv").config();
console.log("🔑 Loaded JWT_SECRET:", process.env.JWT_SECRET);

// Import models (ensures relationships are set up)
require("./models");

// Import routes
const authRoutes = require("./routes/auth");
const workerRoutes = require("./routes/worker");
const supervisorRoutes = require("./routes/supervisor");
const managerRoutes = require("./routes/manager");
const adminRoutes = require("./routes/admin");
const shiftRoutes = require("./routes/shift");
const attendanceRoutes = require("./routes/attendance");
const alertRoutes = require("./routes/alert");
const reportRoutes = require("./routes/report");
const issueRoutes = require("./routes/issue");

const app = express();
app.use(cors());
app.use(express.json());

// Register routes
app.use("/auth", authRoutes);
app.use("/worker", workerRoutes);
app.use("/supervisor", supervisorRoutes);
app.use("/manager", managerRoutes);
app.use("/admin", adminRoutes);
app.use("/shifts", shiftRoutes);
app.use("/attendance", attendanceRoutes);
app.use("/alerts", alertRoutes);
app.use("/reports", reportRoutes);
app.use("/issues", issueRoutes);

// ✅ Ensure database sync before starting the server
const startServer = async () => {
  try {
    console.log("🔄 Synchronizing database...");
    await sequelize.sync({ alter: true }); // Ensures schema is updated
    console.log("✅ Database synchronized successfully");

    // Start server after successful DB sync
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
  } catch (error) {
    console.error("❌ Database synchronization failed:", error);
  }
};

startServer();

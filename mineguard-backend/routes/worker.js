const express = require("express");
const auth = require("../middlewares/auth");
const { getWorkerAttendance, getWorkerShifts } = require("../controllers/workerController");
const { WorkerShift, Shift, Attendance, Alert, User } = require("../models");
const router = express.Router();

// Worker Dashboard (Only Workers Can Access)
router.get("/dashboard", auth(["worker"]), (req, res) => {
  res.json({ message: `Welcome Worker ${req.user.userId}` });
});

//router.get("/attendance", auth(["worker"]), getWorkerAttendance);

// Get assigned shifts for a worker
router.get("/assigned-shifts", auth(["worker"]), async (req, res) => {
  try {
    const workerId = req.user.userId;

    const assignedShifts = await WorkerShift.findAll({
      where: { workerId },
      include: [
        {
          model: Shift,
          attributes: ["id", "name", "startTime", "endTime", "location", "date"], // ✅ Ensure these fields are included
        },
      ],
    });

    console.log("Fetched Shifts:", assignedShifts); // ✅ Debug the API response

    if (!assignedShifts.length) {
      return res.json({ success: true, shifts: [] });
    }

    res.json({ success: true, shifts: assignedShifts });
  } catch (error) {
    console.error("Error fetching shifts:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
});


// 📌 API to fetch worker's attendance records
router.get("/attendance", auth(["worker"]), async (req, res) => {
  try {
    const workerId = req.user.userId;

    if (!workerId) {
      return res.status(400).json({ message: "Worker ID is missing from token" });
    }

    // Fetch attendance records for the worker
    const attendanceRecords = await Attendance.findAll({
      where: { workerId },
      include: [
        {
          model: Shift,
          as: "shiftDetails",
          attributes: ["id", "name", "date", "startTime", "endTime"], // ✅ Fix: Use "name" instead of "shiftName"
        },
      ],
      attributes: ["status"], // Fetch only status (present/absent)
    });

    if (!attendanceRecords.length) {
      return res.status(404).json({ message: "No attendance records found" });
    }

    res.status(200).json({ attendance: attendanceRecords });
  } catch (error) {
    console.error("Error fetching worker attendance:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

// GET alerts messages
router.get("/alerts", auth(["worker"]), async (req, res) => {
  try {
    const { status } = req.query; // "active" | "resolved" | undefined

    let whereCondition = {};
    if (status === "active") whereCondition.status = "active";
    else if (status === "resolved") whereCondition.status = "resolved";

    const alerts = await Alert.findAll({
      where: whereCondition,
      order: [["createdAt", "DESC"]],
      include: [{ model: User, as: "manager", attributes: ["id", "name"] }],
    });

    res.status(200).json({ success: true, alerts });
  } catch (error) {
    console.error("❌ Error fetching alerts for worker:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
});

router.get("/test", (req, res) => {
    res.json({ message: "API is working!" });
});

module.exports = router;

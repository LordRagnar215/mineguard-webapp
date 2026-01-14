const express = require("express");
const auth = require("../middlewares/auth");
const { markAttendance, getAllAttendanceRecords } = require("../controllers/supervisorController");
const router = express.Router();
const Worker = require("../models/User");
const { WorkerShift, Shift, User, Alert, Attendance, Issue } = require("../models"); // ✅ Ensure User is imported
const ShiftReport = require("../models/ShiftReport"); // ✅ Fixes the ReferenceError



// Supervisor Dashboard (Only Supervisors Can Access)
router.get("/dashboard", auth(["supervisor"]), (req, res) => {
  res.json({ message: `Welcome Supervisor ${req.user.userId}` });
});

// Fetch all workers (Only Supervisors Can Access)
router.get("/workers", auth(["supervisor"]), async (req, res) => {
  try {
    const workers = await Worker.findAll({ where: { role: "worker" } });
    res.json(workers);
  } catch (error) {
    res.status(500).json({ message: "Error fetching workers", error });
  }
});

// Fetch shifts assigned to the logged-in supervisor
router.get("/shifts", auth(["supervisor"]), async (req, res) => {
  try {
    const supervisorId = req.user.userId; // Get supervisor ID from token

    const shifts = await Shift.findAll({
      where: { supervisorId }, // ✅ Fetch only shifts where the logged-in supervisor is assigned
      attributes: ["id", "name", "location", "startTime", "endTime", "date"], // ✅ Only fetch necessary details
    });

    return res.json({ success: true, shifts });
  } catch (error) {
    console.error("Error fetching shifts:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
});


// ✅ Fetch only workers assigned to the selected shift
router.get("/shift-workers/:shiftId", auth(["supervisor"]), async (req, res) => {
  try {
    const { shiftId } = req.params;

    const assignedWorkers = await WorkerShift.findAll({
      where: { shiftId },
      include: [
        {
          model: User, // ✅ Correctly fetch workers from User table
          attributes: ["id", "name", "role"], // ✅ Select required fields
        },
      ],
    });

    if (!assignedWorkers || assignedWorkers.length === 0) {
      return res.json({ success: true, workers: [] });
    }

    // ✅ Extract worker details
    const workerDetails = assignedWorkers
      .filter(ws => ws.User) // ✅ Remove null values
      .map(ws => ({
        id: ws.User.id,
        name: ws.User.name,
        role: ws.User.role,
      }));

    res.json({ success: true, workers: workerDetails });
  } catch (error) {
    console.error("❌ Error fetching shift workers:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
});





// ✅ GET: Fetch Assigned Shifts for Supervisor
router.get("/assigned-shifts", auth(["supervisor"]), async (req, res) => {
  try {
    const supervisorId = req.user.userId; // Get logged-in supervisor's ID

    // ✅ Fetch shifts where the supervisor is assigned
    const assignedShifts = await Shift.findAll({
      where: { supervisorId },
      attributes: ["id", "name", "location", "startTime", "endTime", "date"], // Fetch only necessary details
    });

    console.log("📌 Supervisor Assigned Shifts:", assignedShifts);

    res.json({ success: true, shifts: assignedShifts });
  } catch (error) {
    console.error("❌ Error fetching supervisor assigned shifts:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
});



// Mark attendance for multiple workers in a shift
router.post("/mark-attendance", auth(["supervisor"]), async (req, res) => {
  try {
    const { attendance } = req.body; // Expecting an array
    const supervisorId = req.user.userId; // Extracted from JWT token

    if (!attendance || !Array.isArray(attendance) || attendance.length === 0) {
      return res.status(400).json({ success: false, message: "Invalid attendance data." });
    }

    const failedRecords = [];

    for (const record of attendance) {
      const { shiftId, workerId, status } = record;

      if (!shiftId || !workerId || !status) {
        failedRecords.push({ shiftId, workerId, error: "Missing required fields." });
        continue;
      }

      // Check if attendance is already marked
      const existingAttendance = await Attendance.findOne({
        where: { shiftId, workerId },
      });

      if (existingAttendance) {
        failedRecords.push({ shiftId, workerId, error: "Already marked." });
        continue;
      }

      // Insert attendance record
      await Attendance.create({
        workerId,
        shiftId,
        supervisorId,
        status, // Store selected status (Present/Absent)
      });
    }

    if (failedRecords.length === attendance.length) {
      return res.status(400).json({ success: false, message: "Attendance already marked for all workers.", failedRecords });
    }

    return res.status(201).json({
      success: true,
      message: "✅ Attendance marked successfully!",
      failedRecords, // Return any skipped records
    });

  } catch (error) {
    console.error("Error marking attendance:", error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
});



//checking the attendance
router.get("/attendance/check", async (req, res) => {
  try {
    const { shiftId } = req.query;
    const supervisorId = req.user.userId; // Extracted from JWT

    const attendanceRecord = await Attendance.findOne({
      where: { shiftId, supervisorId },
    });

    return res.json({ attendanceMarked: !!attendanceRecord });
  } catch (error) {
    console.error("Error fetching attendance:", error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
});

//Fetching the attendance - view Only
router.get("/view-attendance", auth(["supervisor"]), async (req, res) => {
  try {
    const supervisorId = req.user.userId;

    // Fetch all shifts where attendance was marked
    const shifts = await Shift.findAll({
      where: { supervisorId },
      include: [
        {
          model: Attendance,
          as: "attendanceRecords", // ✅ Match alias name
          include: [{ model: User, as: "workerAttendance", attributes: ["id", "name"] }], // ✅ Match alias name
        },
      ],
    });

    // Format the response
    const attendanceRecords = shifts.map((shift) => ({
      shiftId: shift.id,
      shiftName: shift.name,
      location: shift.location,
      startTime: shift.startTime,
      endTime: shift.endTime,
      date: shift.date,
      workers: shift.attendanceRecords.map((record) => ({
        workerId: record.workerId,
        name: record.workerAttendance ? record.workerAttendance.name : "Unknown",
        status: record.status,
      })),
    }));

    res.status(200).json({ attendance: attendanceRecords });
  } catch (error) {
    console.error("Error fetching attendance:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
});

// Fetch Attendance Records (Only Supervisors Can Access)
router.get("/attendance", auth(["supervisor"]), getAllAttendanceRecords);

// ✅ POST: Report an issue for a shift (Supervisor Only)
router.post("/report-issue", auth(["supervisor"]), async (req, res) => {
  try {
    const { shiftId, description, priority } = req.body;
    const supervisorId = req.user.userId; // Get supervisor ID from token

    if (!shiftId || !description || !priority) {
      return res.status(400).json({ success: false, message: "All fields are required." });
    }

    const issue = await Issue.create({
      shiftId,
      supervisorId,
      description,
      priority,
      status: "pending",
    });

    return res.status(201).json({ success: true, message: "Issue reported successfully.", issue });
  } catch (error) {
    console.error("❌ Error reporting issue:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// GET alerts messages
router.get("/alerts", auth(["supervisor"]), async (req, res) => {
  try {
    const { status } = req.query; // active or resolved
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
    console.error("❌ Error fetching alerts for supervisor:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
});

router.post("/report/:shiftId", auth(["supervisor"]), async (req, res) => {
  try {
    const supervisorId = req.user.userId;
    const shiftId = req.params.shiftId;
    const { summary, issues, recommendations } = req.body;

    // Check if the report already exists
    const existing = await ShiftReport.findOne({ where: { shiftId } });
    if (existing) {
      return res.status(400).json({ success: false, message: "Report already submitted" });
    }

    const newReport = await ShiftReport.create({
      shiftId,
      supervisorId,
      summary,
      issues,
      recommendations,
      date: new Date(),
    });

    res.json({ success: true, report: newReport });
  } catch (error) {
    console.error("❌ Error submitting report:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
});

router.get("/shift-issues/:shiftId", auth(["supervisor"]), async (req, res) => {
  const { shiftId } = req.params;

  try {
    const issues = await Issue.findAll({
      where: { shiftId },
      attributes: ["description", "priority", "createdAt"],
      order: [["createdAt", "ASC"]],
    });

    res.json({ success: true, issues });
  } catch (error) {
    console.error("❌ Error fetching shift issues:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
});

module.exports = router;

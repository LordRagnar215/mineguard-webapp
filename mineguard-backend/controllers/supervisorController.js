const Attendance = require("../models/Attendance");



exports.markAttendance = async (req, res) => {
  try {
    const { attendance } = req.body; // ✅ Get attendance data

    if (!attendance || attendance.length === 0) {
      return res.status(400).json({ error: "❌ Attendance data is required" });
    }

    // ✅ Validate all records have workerId & shiftId
    for (const record of attendance) {
      if (!record.workerId || !record.shiftId) {
        return res.status(400).json({ error: "❌ workerId and shiftId are required for all records" });
      }
    }

    // ✅ Save attendance records in bulk
    await Attendance.bulkCreate(attendance);

    res.status(201).json({ message: "✅ Attendance marked successfully" });
  } catch (error) {
    console.error("Error marking attendance:", error);
    res.status(500).json({ error: "❌ Server error while marking attendance" });
  }
};


exports.markAttendance = async (req, res) => {
  try {
    const { attendance } = req.body; // ✅ Get attendance data

    if (!attendance || attendance.length === 0) {
      return res.status(400).json({ error: "❌ Attendance data is required" });
    }

    // ✅ Validate all records have workerId & shiftId
    for (const record of attendance) {
      if (!record.workerId || !record.shiftId) {
        return res.status(400).json({ error: "❌ workerId and shiftId are required for all records" });
      }
    }

    // ✅ Save attendance records in bulk
    await Attendance.bulkCreate(attendance);

    res.status(201).json({ message: "✅ Attendance marked successfully" });
  } catch (error) {
    console.error("Error marking attendance:", error);
    res.status(500).json({ error: "❌ Server error while marking attendance" });
  }
};


// Get all attendance records (for supervisor)
exports.getAllAttendanceRecords = async (req, res) => {
  try {
    if (req.user.role !== "supervisor") {
      return res.status(403).json({ message: "Only supervisors can view attendance." });
    }

    const records = await Attendance.findAll();
    res.status(200).json({ success: true, records });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

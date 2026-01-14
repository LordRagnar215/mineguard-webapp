const Attendance = require("../models/Attendance");
const Shift = require("../models/Shift");

exports.getWorkerAttendance = async (req, res) => {
  try {
    const { id, role } = req.user;
    if (role !== "worker") {
      return res.status(403).json({ message: "Access denied!" });
    }

    const attendanceRecords = await Attendance.findAll({ where: { workerId: id } });
    res.status(200).json({ success: true, attendanceRecords });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getAssignedShifts = async (req, res) => {
    try {
        console.log("🔍 API called for assigned shifts");

        if (!req.user || !req.user.id) {
            console.log("❌ No user found in request");
            return res.status(401).json({ error: "Unauthorized" });
        }

        const workerId = req.user.id;
        console.log("🔍 Worker ID from JWT:", workerId);

        const assignedShifts = await WorkerShift.findAll({
            where: { workerId },
            include: [{ model: Shift }],
        });

        console.log("✅ Shifts found:", assignedShifts);

        if (!assignedShifts.length) {
            console.log("⚠️ No shifts assigned for worker:", workerId);
            return res.status(200).json({ message: "No shifts assigned." });
        }

        res.status(200).json(assignedShifts);
    } catch (error) {
        console.error("❌ Error fetching assigned shifts:", error);
        res.status(500).json({ error: "Server error" });
    }
};


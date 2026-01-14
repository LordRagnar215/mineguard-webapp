const Attendance = require("../models/Attendance");

// ✅ Mark Worker Attendance
exports.markAttendance = async (req, res) => {
  try {
    const { workerId, shiftId, status } = req.body;

    if (!workerId || !shiftId || !status) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const attendance = await Attendance.create({ workerId, shiftId, status });

    res.status(201).json({ message: "Attendance marked successfully", attendance });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// ✅ Get Attendance for a Worker
exports.getWorkerAttendance = async (req, res) => {
  try {
    const { workerId } = req.params;
    const attendanceRecords = await Attendance.findAll({ where: { workerId } });

    res.status(200).json(attendanceRecords);
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// ✅ Get Attendance for a Shift
exports.getShiftAttendance = async (req, res) => {
  try {
    const { shiftId } = req.params;
    const attendanceRecords = await Attendance.findAll({ where: { shiftId } });

    res.status(200).json(attendanceRecords);
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

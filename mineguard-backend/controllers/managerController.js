const Attendance = require("../models/Attendance");
const Report = require("../models/Report");

exports.getAllReports = async (req, res) => {
  try {
    if (!["manager", "head"].includes(req.user.role)) {
      return res.status(403).json({ message: "Only managers and heads can view reports." });
    }

    const reports = await Report.findAll();
    res.status(200).json({ success: true, reports });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getAllAttendance = async (req, res) => {
  try {
    if (!["manager", "head"].includes(req.user.role)) {
      return res.status(403).json({ message: "Only managers and heads can view attendance records." });
    }

    const attendanceRecords = await Attendance.findAll();
    res.status(200).json({ success: true, attendanceRecords });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

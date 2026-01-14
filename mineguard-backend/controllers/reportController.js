const Report = require("../models/Report");
const User = require("../models/User");

// Generate a new report
exports.createReport = async (req, res) => {
  try {
    const { title, content } = req.body;
    const { id, role } = req.user; // Extracting user ID and role from token

    if (!["supervisor", "manager", "head"].includes(role)) {
      return res.status(403).json({ message: "Only authorized roles can generate reports." });
    }

    const report = await Report.create({ title, content, generatedBy: id, role });

    res.status(201).json({ success: true, report });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get all reports (for managers and heads)
exports.getReports = async (req, res) => {
  try {
    const { role } = req.user;

    if (!["manager", "head"].includes(role)) {
      return res.status(403).json({ message: "Only managers and heads can access reports." });
    }

    const reports = await Report.findAll();
    res.status(200).json({ success: true, reports });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

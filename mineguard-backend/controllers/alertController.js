const Alert = require("../models/Alert");

// Create an alert
exports.createAlert = async (req, res) => {
  try {
    const { message, type, targetRole } = req.body;
    const alert = await Alert.create({ message, type, targetRole });

    res.status(201).json({ success: true, alert });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get alerts by role
exports.getAlertsForRole = async (req, res) => {
  try {
    const { role } = req.user; // Role is extracted from the JWT token
    const alerts = await Alert.findAll({ where: { targetRole: role } });

    res.status(200).json({ success: true, alerts });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

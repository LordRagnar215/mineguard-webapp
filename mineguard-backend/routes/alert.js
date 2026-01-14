const express = require("express");
const router = express.Router();
const Alert = require("../models/Alert");

// ✅ Manager creates an alert
router.post("/create", async (req, res) => {
  try {
    const { managerId, message, priority } = req.body;

    const alert = await Alert.create({
      managerId,
      message,
      priority,
    });

    res.status(201).json({ message: "Alert created successfully", alert });
  } catch (error) {
    console.error("Error creating alert:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ✅ Workers & Supervisors fetch alerts
router.get("/", async (req, res) => {
  try {
    const alerts = await Alert.findAll();
    res.json({ alerts });
  } catch (error) {
    console.error("Error fetching alerts:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;

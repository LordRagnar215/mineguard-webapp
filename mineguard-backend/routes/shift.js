const express = require("express");
const auth = require("../middlewares/auth");
const { createShift, getShifts, updateShift, deleteShift } = require("../controllers/shiftController");
const Shift = require("../models/Shift");  // ✅ Import the Shift model


const router = express.Router();

// Create a shift (Only Managers/Admins can create shifts)
router.post("/", auth(["manager", "admin"]), createShift);

// Get all shifts (Supervisors and Managers can view shifts)
router.get("/", auth(["supervisor", "manager", "admin"]), getShifts);

// Update a shift (Only Managers/Admins can update shifts)
router.put("/:id", auth(["manager", "admin"]), updateShift);

// Delete a shift (Only Managers/Admins can delete shifts)
router.delete("/:id", auth(["manager", "admin"]), deleteShift);

// Get assigned shifts for a supervisor
router.get("/assigned", async (req, res) => {
    try {
        const { supervisorId } = req.query;

        // Validate supervisorId
        if (!supervisorId || supervisorId === "null") {
            return res.status(400).json({ error: "Invalid supervisorId" });
        }

        const assignedShifts = await Shift.findAll({
            where: { supervisorId },
        });

        res.json(assignedShifts);
    } catch (error) {
        console.error("Error fetching assigned shifts:", error);
        res.status(500).json({ error: "Internal server error" });
    }
});


module.exports = router;

const express = require("express");
const auth = require("../middlewares/auth");
const { getAllReports, getAllAttendance } = require("../controllers/managerController");
const router = express.Router();
const { User, Shift, WorkerShift, Issue, Alert, ShiftReport, Attendance } = require("../models");
const bcrypt = require("bcryptjs"); 
const { Op } = require("sequelize"); 
const {sequelize} = require("../models") 


// Manager Dashboard (Only Managers Can Access)
router.get("/dashboard", auth(["manager"]), (req, res) => {
  res.json({ message: `Welcome Manager ${req.user.userId}` });
});

// ✅ API to fetch all shifts
router.get("/shifts", async (req, res) => {
  try {
    const shifts = await Shift.findAll({
  include: [
    {
      model: WorkerShift,
      include: [{ model: User, as: "worker" }] 
    },
    {
      model: User, 
      as: "supervisor",  
    }
  ],
});

    res.json(shifts);
  } catch (error) {
    console.error("Error fetching shifts:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});


// Fetch all Workers and Supervisors
router.get("/workers", auth(["manager"]), async (req, res) => {
  try {
    const workersAndSupervisors = await User.findAll({
      where: { role: ["worker", "supervisor"] },
    });
    res.json(workersAndSupervisors);
  } catch (error) {
    console.error("Error fetching workers and supervisors:", error);
    res.status(500).json({ message: "Error fetching users" });
  }
});

// Fetch all Workers only
router.get("/workersOnly", auth(["manager"]), async (req, res) => {
  try {
    const workersAndSupervisors = await User.findAll({
      where: { role: ["worker"] },
    });
    res.json(workersAndSupervisors);
  } catch (error) {
    console.error("Error fetching workers and supervisors:", error);
    res.status(500).json({ message: "Error fetching users" });
  }
});

// ✅ Assign Workers to Shift
router.post("/assign-workers", auth(["manager"]), async (req, res) => {
  const transaction = await sequelize.transaction();

  try {
    console.log("🔹 Received Assign Workers Request:", req.body);

    const { shiftId, workerIds } = req.body;

    if (!shiftId || !workerIds || workerIds.length === 0) {
      console.log("❌ Missing required fields");
      return res.status(400).json({ message: "Shift ID and at least one worker ID are required." });
    }

    // ✅ Check if Shift Exists
    const shift = await Shift.findByPk(shiftId);
    if (!shift) {
      console.log("❌ Shift not found");
      return res.status(404).json({ message: "Shift not found" });
    }

    // ✅ Validate Workers
    const validWorkers = await User.findAll({
      where: { id: workerIds, role: "worker" },
    });

    const validWorkerIds = validWorkers.map(worker => worker.id);

    if (validWorkerIds.length === 0) {
      console.log("❌ No valid workers found");
      return res.status(400).json({ message: "No valid workers found" });
    }

    // ✅ Prevent Duplicate Assignments
    const existingAssignments = await WorkerShift.findAll({
      where: { shiftId, workerId: validWorkerIds },
    });

    const alreadyAssignedIds = existingAssignments.map(w => w.workerId);
    const newWorkerIds = validWorkerIds.filter(id => !alreadyAssignedIds.includes(id));

    if (newWorkerIds.length === 0) {
      console.log("⚠️ All selected workers are already assigned to this shift.");
      return res.status(400).json({ message: "All selected workers are already assigned to this shift." });
    }

    // ✅ Assign Workers to Shift
    await Promise.all(
      newWorkerIds.map(workerId =>
        WorkerShift.create(
          { shiftId, workerId, role: "worker" }, // Corrected field names
          { transaction }
        )
      )
    );

    await transaction.commit();
    console.log("✅ Workers assigned successfully");
    return res.status(201).json({ message: "Workers assigned successfully." });

  } catch (error) {
    await transaction.rollback();
    console.error("❌ Error assigning workers:", error);
    return res.status(500).json({ message: "Internal server error." });
  }
});


// Unassign workers from a shift
router.post("/unassign-workers", auth(["manager"]), async (req, res) => {
  try {
    const { shiftId, workerIds } = req.body;

    if (!shiftId || !workerIds || workerIds.length === 0) {
      return res.status(400).json({ message: "Shift ID and worker IDs are required." });
    }

    await WorkerShift.destroy({
      where: {
        shiftId,
        workerId: workerIds,
      },
    });

    return res.status(200).json({ message: "Workers unassigned successfully." });
  } catch (error) {
    console.error("❌ Error unassigning workers:", error);
    return res.status(500).json({ message: "Internal server error." });
  }
});


// ✅ Fixed Create Shift API
router.post("/create-shift", auth(["manager"]), async (req, res) => {
  try {
    console.log("Received Shift Data:", req.body); 

    const { name, date, startTime, endTime, location, supervisorId } = req.body;

    if (!name || !date || !startTime || !endTime || !location || !supervisorId) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // ✅ Check if Supervisor Exists
    const supervisor = await User.findOne({ where: { id: supervisorId, role: "supervisor" } });
    if (!supervisor) {
      return res.status(404).json({ message: "Supervisor not found" });
    }

    // ✅ Create Shift
    const shift = await Shift.create({
      name,
      date,
      startTime,
      endTime,
      location,
      supervisorId, // ✅ Ensure this field is being set
    });

    return res.status(201).json({ message: "Shift created successfully", shift });

  } catch (error) {
    console.error("❌ Error creating shift:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
});


// shift with its assigned worker
router.get('/shifts-with-workers', auth(["manager","admin"]), async (req, res) => {
  try {
    const shifts = await Shift.findAll({
      include: [{
        model: User,
        as: 'workers', // must match alias in association
        where: { role: 'worker' },
        attributes: ['id', 'name'],
        through: { attributes: [] }, // hide join table fields
        required: false // set to true if you only want shifts WITH workers
      }]
    });

    const formatted = shifts.map(shift => ({
      id: shift.id,
      name: shift.name,
      date: shift.date,
      assignedWorkers: shift.workers?.map(w => ({
        id: w.id,
        name: w.name
      })) || [] // fallback to empty array if no workers
    }));

    res.json({ shifts: formatted });
  } catch (error) {
    console.error("❌ Error fetching shifts with workers:", error);
    res.status(500).json({ message: "Internal server error." });
  }
});
/*
router.post('/auto-assign-workers', auth(['manager']), async (req, res) => {
  try {
    const shifts = await Shift.findAll({ where: { date: { [Op.gte]: new Date() } } });
    const workers = await User.findAll({ where: { role: 'worker' } });

    if (!shifts.length || !workers.length) {
      return res.status(400).json({ message: 'No shifts or workers available for auto-assign.' });
    }

    const assignments = [];

    const workerLastShift = {}; // { workerId: lastAssignedShiftDate }

    for (const shift of shifts) {
      // Get available workers (rested enough)
      const availableWorkers = workers.filter(worker => {
        const lastDate = workerLastShift[worker.id];
        if (!lastDate) return true; // Never assigned yet
        const diffHours = (new Date(shift.date) - new Date(lastDate)) / (1000 * 60 * 60);
        return diffHours >= 8; // 8 hours rest
      });

      if (availableWorkers.length === 0) {
        console.warn(`⚠️ No available workers for shift ${shift.id}`);
        continue;
      }

      // Shuffle and pick 5 workers (or less if available less)
      const shuffled = availableWorkers.sort(() => 0.5 - Math.random());
      const assignedWorkers = shuffled.slice(0, 5); // You can make 5 configurable

      for (const worker of assignedWorkers) {
        assignments.push({
          shiftId: shift.id,
          workerId: worker.id,
        });

        workerLastShift[worker.id] = shift.date; // Update last shift
      }
    }

    if (assignments.length === 0) {
      return res.status(400).json({ message: "No workers assigned. Try later." });
    }

    await WorkerShift.bulkCreate(assignments);

    res.json({ message: 'Auto assignment completed successfully.', assigned: assignments.length });
  } catch (error) {
    console.error("Auto Assign Error:", error);
    res.status(500).json({ message: 'Internal Server Error', error: error.message });
  }
});
*/
// ✨ NEW - Reset Assignments (inline inside routes/manager.js itself)
router.delete('/reset-assignments', async (req, res) => {
  try {
    // Reset the workers assigned to shifts (using Sequelize)
    await WorkerShift.destroy({ where: {} }); // Clears all assignments
    res.status(200).json({ message: "All assignments reset successfully" });
  } catch (error) {
    console.error("Error resetting assignments:", error);
    res.status(500).json({ message: "Failed to reset assignments" });
  }
});

// ✨ NEW - Auto Assign Workers (inline inside routes/manager.js itself)
router.post('/auto-assign-workers', async (req, res) => {
  try {
    const { minimumWorkersPerShift = 2 } = req.body;

    // Get all shifts and workers using Sequelize
    const shifts = await Shift.findAll({ order: [['date', 'ASC']] });
    const workers = await User.findAll({ where: { role: 'worker' } });

    if (shifts.length === 0 || workers.length === 0) {
      return res.status(400).json({ message: "No shifts or workers available." });
    }

    const workerAssignments = {};
    const shiftAssignments = {};

    // Prepare shift assignment map
    shifts.forEach(shift => {
      shiftAssignments[shift.id] = [];
    });

    const availableWorkers = [...workers];

    // Assign workers to shifts
    shifts.forEach(shift => {
      const eligibleWorkers = availableWorkers.filter(worker => {
        const assignments = workerAssignments[worker.id] || [];
        if (assignments.length === 0) return true;

        const lastShiftDate = assignments[assignments.length - 1];
        const currentDate = new Date(shift.date);

        const hoursDifference = (currentDate - new Date(lastShiftDate)) / (1000 * 60 * 60);

        return hoursDifference >= 8; // Ensure minimum 8 hours rest
      });

      eligibleWorkers.sort(() => 0.5 - Math.random()); // Randomize eligible workers

      const neededWorkers = Math.min(minimumWorkersPerShift, eligibleWorkers.length);

      const selectedWorkers = eligibleWorkers.slice(0, neededWorkers);

      shiftAssignments[shift.id] = selectedWorkers.map(worker => worker.id);

      selectedWorkers.forEach(worker => {
        if (!workerAssignments[worker.id]) workerAssignments[worker.id] = [];
        workerAssignments[worker.id].push(shift.date);
      });
    });

    // Assign workers to shifts in the database using Sequelize
    for (const shiftId in shiftAssignments) {
      const workerIds = shiftAssignments[shiftId];

      // Delete previous worker assignments and add new ones
      await WorkerShift.destroy({ where: { shiftId } });

      await Promise.all(workerIds.map(workerId =>
        WorkerShift.create({ shiftId, workerId })
      ));
    }

    res.status(200).json({ message: "Workers auto-assigned successfully!" });

  } catch (error) {
    console.error("Error in auto-assigning workers:", error);
    res.status(500).json({ message: "Failed to auto-assign workers" });
  }
});

//delete shift
router.delete("/shifts/:id", auth(["manager", "admin"]), async (req, res) => {
  try {
    const { id } = req.params;
    const shift = await Shift.findByPk(id);
    
    if (!shift) {
      return res.status(404).json({ message: "Shift not found" });
    }

    await shift.destroy();
    res.json({ message: "Shift deleted successfully" });
  } catch (error) {
    console.error("Error deleting shift:", error);
    res.status(500).json({ message: "Error deleting shift", error });
  }
});

// ✅ Update Shift API (Edit Shift)
router.put("/shifts/:id", auth(["manager", "admin"]), async (req, res) => {
  try {
    const { id } = req.params;
    const { name, date, startTime, endTime, location, supervisorId } = req.body;

    // ✅ Find the shift by ID
    const shift = await Shift.findByPk(id);
    if (!shift) {
      return res.status(404).json({ message: "Shift not found" });
    }

    // ✅ Update shift details
    await shift.update({ name, date, startTime, endTime, location, supervisorId });

    res.json({ message: "Shift updated successfully", shift });
  } catch (error) {
    console.error("Error updating shift:", error);
    res.status(500).json({ message: "Failed to update shift", error });
  }
});

// ✅ Add Worker/Supervisor API
router.post("/add-worker", auth(["manager"]), async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Validate inputs
    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: "All fields are required." });
    }

    // Ensure role is valid
    if (!["worker", "supervisor"].includes(role)) {
      return res.status(400).json({ message: "Invalid role. Choose worker or supervisor." });
    }

    // Check if the email already exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: "Email already in use." });
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create worker/supervisor
    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      role,
    });

    res.status(201).json({ message: "Worker/Supervisor added successfully", user: newUser });
  } catch (error) {
    console.error("Error adding worker/supervisor:", error);
    res.status(500).json({ message: "Failed to add worker/supervisor", error });
  }
});

// ✅ Remove Worker/Supervisor API
router.delete("/remove-worker/:userId", auth(["manager"]), async (req, res) => {
  try {
    const { userId } = req.params;

    // Check if the user exists
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Delete the user
    await user.destroy();
    res.json({ message: "User removed successfully" });
  } catch (error) {
    console.error("Error removing worker/supervisor:", error);
    res.status(500).json({ message: "Failed to remove user" });
  }
});

//fetch supervisors
router.get("/supervisors", auth(["manager", "admin"]), async (req, res) => {
  try {
    const supervisors = await User.findAll({
      where: { role: "supervisor" },
      attributes: ["id", "name"], // Only return necessary fields
    });
    res.json(supervisors);
  } catch (error) {
    console.error("Error fetching supervisors:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

// ✅ GET: Fetch all reported issues (Only Managers Can Access)
router.get("/reported-issues", auth(["manager"]), async (req, res) => {
  try {
    const { status } = req.query; // Get status from query params
    const whereCondition = status ? { status } : {}; // Fetch based on status

    const issues = await Issue.findAll({
      where: whereCondition,
      include: [
        { model: User, as: "supervisor", attributes: ["id", "name"] },
        { model: Shift, as: "shift", attributes: ["id", "name", "date", "location"] },
      ],
      order: [["createdAt", "DESC"]],
    });

    res.status(200).json({ success: true, issues });
  } catch (error) {
    console.error("❌ Error fetching reported issues:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
});


// ✅ PATCH: Resolve an issue (Only Managers Can Access)
router.patch("/resolve-issue/:issueId", auth(["manager"]), async (req, res) => {
  try {
    const { issueId } = req.params;

    const issue = await Issue.findByPk(issueId);
    if (!issue) {
      return res.status(404).json({ success: false, message: "Issue not found." });
    }

    issue.status = "resolved";
    await issue.save();

    res.json({ success: true, message: "Issue marked as resolved." });
  } catch (error) {
    console.error("❌ Error resolving issue:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
});

// ✅ GET: Fetch Alerts by Status (Active or Resolved)
router.get("/alerts", auth(["manager"]), async (req, res) => {
  try {
    const { status } = req.query; // Accept a status filter
    let whereCondition = {}; // Default: Fetch all alerts

    if (status === "active") whereCondition.status = "active";
    if (status === "resolved") whereCondition.status = "resolved";

    const alerts = await Alert.findAll({
      where: whereCondition, // Apply filter based on status
      order: [["createdAt", "DESC"]],
      include: [{ model: User, as: "manager", attributes: ["id", "name"] }],
    });

    res.status(200).json({ success: true, alerts });
  } catch (error) {
    console.error("❌ Error fetching alerts:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
});

// ✅ POST: Create a new alert (Only Managers Can Access)
router.post("/alerts", auth(["manager"]), async (req, res) => {
  try {
    const { message, priority } = req.body; // priority instead of severity
    if (!message || !priority) {
      return res.status(400).json({ success: false, message: "All fields are required." });
    }

    const alert = await Alert.create({
      message,
      priority,  // Use the correct field
      managerId: req.user.userId, // Extracted from JWT token
    });

    res.status(201).json({ success: true, message: "Alert created successfully", alert });
  } catch (error) {
    console.error("❌ Error creating alert:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
});



router.patch("/alerts/:alertId", auth(["manager"]), async (req, res) => {
  try {
    const { alertId } = req.params;
    const alert = await Alert.findByPk(alertId);

    if (!alert) {
      return res.status(404).json({ success: false, message: "Alert not found." });
    }

    alert.status = "resolved";
    await alert.save(); // ✅ Ensure the status is updated in the database

    console.log(`✅ Alert ID ${alertId} updated to resolved in DB!`); // Debug log

    res.json({ success: true, message: "Alert marked as resolved.", alert });
  } catch (error) {
    console.error("❌ Error resolving alert:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
});

// GET all reports for a specific shift
router.get("/shift-reports/:shiftId", async (req, res) => {
  const { shiftId } = req.params;

  try {
    // 1. Get shift reports with supervisor & shift details
    const reports = await ShiftReport.findAll({
      where: { shiftId },
      include: [
        {
          model: User,
          as: "supervisor", // must match the alias in your model
          attributes: ["id", "name"],
        },
        {
          model: Shift,
          as: "shift",
          attributes: ["id", "name", "startTime", "endTime", "location"],
        },
      ],
    });

    // 2. Get attendance details with worker info
    const attendance = await Attendance.findAll({
      where: { shiftId },
      include: [
        {
          model: User,
          as: "workerAttendance", // must match association alias
          attributes: ["id", "name"],
        },
      ],
    });

    // 3. Get assigned workers from WorkerShift table
    const assignedWorkers = await WorkerShift.findAll({
      where: { shiftId },
      include: [
        {
          model: User,
          attributes: ["id", "name"],
        },
      ],
    });

    res.json({
      reports,
      attendance,
      assignedWorkers,
    });
  } catch (error) {
    console.error("Error fetching shift reports:", error);
    res.status(500).json({ error: "Failed to fetch shift reports" });
  }
});

// GET /manager/check-shift
router.get('/check-shift', auth(["manager"]), async (req, res) => {
  const { date, name, location } = req.query;

  if (!date || !name || !location) {
    return res.status(400).json({ error: "Missing parameters" });
  }

  try {
    const existingShift = await Shift.findOne({
      where: {
        date,
        name,
        location
      }
    });

    res.json({ exists: !!existingShift });
  } catch (err) {
    console.error("Error checking shift:", err);
    res.status(500).json({ error: "Server error" });
  }
});


module.exports = router;

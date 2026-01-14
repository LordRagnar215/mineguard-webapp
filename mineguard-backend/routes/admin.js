const express = require("express");
const auth = require("../middlewares/auth");
const router = express.Router();
const { User, Attendance  } = require("../models"); // adjust path if needed
const bcrypt = require("bcrypt");
const { Sequelize } = require("sequelize");
const ExcelJS = require("exceljs");

// Admin Dashboard (Only Admins Can Access)
router.get("/dashboard", auth(["admin"]), (req, res) => {
  res.json({ message: `Welcome Admin ${req.user.userId}` });
});

// fetch all users
router.get("/users", async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: ["id", "name", "email", "role",  "createdAt"],
      order: [["createdAt", "DESC"]],
    });
    res.json(users);
  } catch (err) {
    console.error("Error fetching users:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

//Update a user’s role
router.put("/users/:id/role", async (req, res) => {
  const { id } = req.params;
  const { role } = req.body;

  try {
    const user = await User.findByPk(id);
    if (!user) return res.status(404).json({ error: "User not found" });

    user.role = role;
    await user.save();

    res.json({ message: "Role updated successfully", user });
  } catch (err) {
    console.error("Error updating role:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

//Soft delete  a user.
router.delete("/users/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const user = await User.findByPk(id);
    if (!user) return res.status(404).json({ error: "User not found" });

    await user.destroy(); // This will delete the user from the database

    res.json({ message: "User deleted successfully" });
  } catch (err) {
    console.error("Error deleting user:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});


//Get all shifts
router.get("/shifts", async (req, res) => {
  const { managerId, date, location } = req.query;

  let whereClause = {};
  if (managerId) whereClause.managerId = managerId;
  if (date) whereClause.date = date;
  if (location) whereClause.location = location;

  try {
    const shifts = await Shift.findAll({
      where: whereClause,
      include: [
        { model: User, as: "supervisor", attributes: ["id", "name"] },
        { model: User, as: "manager", attributes: ["id", "name"] },
      ],
      order: [["date", "DESC"]],
    });
    res.json(shifts);
  } catch (err) {
    console.error("Error fetching shifts:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

//Get summary of attendance for all workers.
router.get("/attendance-summary", async (req, res) => {
  try {
    const summary = await Attendance.findAll({
      attributes: [
        "workerId",
        [Sequelize.fn("COUNT", Sequelize.col("Attendance.id")), "total"], // Explicitly reference Attendance.id
        [Sequelize.fn("SUM", Sequelize.literal(`CASE WHEN status = 'present' THEN 1 ELSE 0 END`)), "present"],
        [Sequelize.fn("SUM", Sequelize.literal(`CASE WHEN status = 'absent' THEN 1 ELSE 0 END`)), "absent"],
      ],
      group: ["workerId", "workerInfo.id"], // Ensure that workerInfo.id is grouped
      include: [
        { model: User, as: "workerInfo", attributes: ["id", "name"] }, // Explicitly select id and name from workerInfo
      ],
    });
    res.json(summary);
  } catch (err) {
    console.error("Error fetching attendance summary:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

//download attendance summary
router.get("/download-attendance-report", async (req, res) => {
  try {
    // Fetch all users with role "worker"
    const workers = await User.findAll({ where: { role: "worker" } });

    // For each worker, count total shifts, present, and absent
    const attendanceData = await Promise.all(
      workers.map(async (worker) => {
        const total = await Attendance.count({ where: { workerId: worker.id } });
        const present = await Attendance.count({
          where: { workerId: worker.id, status: "present" },
        });
        const absent = total - present;

        return {
          name: worker.name,
          total,
          present,
          absent,
        };
      })
    );

    // Create Excel workbook
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Attendance Report");

    worksheet.columns = [
      { header: "Worker Name", key: "name", width: 30 },
      { header: "Total Shifts", key: "total", width: 15 },
      { header: "Present", key: "present", width: 10 },
      { header: "Absent", key: "absent", width: 10 },
    ];

    worksheet.addRows(attendanceData);

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    res.setHeader("Content-Disposition", "attachment; filename=attendance_report.xlsx");

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error("Error generating attendance report:", error);
    res.status(500).json({ error: "Failed to generate attendance report" });
  }
});

// Create a new user (with hashed password)
router.post("/add-user", async (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password || !role) {
    return res.status(400).json({ error: "All fields are required" });
  }

  try {
    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(409).json({ error: "Email already in use" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      role,
      status: "active",
    });

    res.status(201).json({ message: "User created successfully", user: newUser });
  } catch (err) {
    console.error("Error creating user:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Reset/Change User Password
router.patch("/users/:id/password", async (req, res) => {
  const { id } = req.params;
  const { password } = req.body;

  if (!password) {
    return res.status(400).json({ error: "Password is required" });
  }

  try {
    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    user.password = hashedPassword;

    await user.save();

    res.json({ message: "Password reset successfully" });
  } catch (err) {
    console.error("Error resetting password:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Update user info (name, email) - Admin only
router.put('/update-user/:id', async (req, res) => {
  const userId = req.params.id;
  const { name, email } = req.body;

  try {
    const user = await User.findByPk(userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check if new email is already taken (by another user)
    if (email && email !== user.email) {
      const existingEmailUser = await User.findOne({ where: { email } });

      if (existingEmailUser && existingEmailUser.id !== userId) {
        return res.status(409).json({ error: 'Email is already in use by another user' });
      }

      user.email = email;
    }

    // Update name if provided
    if (name) {
      user.name = name;
    }

    await user.save();

    res.status(200).json({
      message: 'User information updated successfully',
      user,
    });
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});


module.exports = router;

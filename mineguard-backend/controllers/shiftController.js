const Shift = require("../models/Shift");

// ✅ Create a new shift
exports.createShift = async (req, res) => {
  try {
    const { name, startTime, endTime, date } = req.body;

    if (!name || !startTime || !endTime || !date) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const shift = await Shift.create({ name, startTime, endTime, date });

    res.status(201).json({ message: "Shift created successfully", shift });
  } catch (error) {
    console.error("Error creating shift:", error);
    res.status(500).json({ message: "Server error while creating shift" });
  }
};

// ✅ Get all shifts
exports.getShifts = async (req, res) => {
  try {
    const shifts = await Shift.findAll({
      include: {
        model: User, 
        as: "supervisor", // Ensure this alias matches your Sequelize relationship
        attributes: ["id", "name"], // Fetch supervisor name
      },
    });

    res.json(shifts);
  } catch (error) {
    console.error("Error fetching shifts:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ Update a shift
exports.updateShift = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, startTime, endTime, date } = req.body;

    const shift = await Shift.findByPk(id);
    if (!shift) {
      return res.status(404).json({ message: "Shift not found" });
    }

    await shift.update({ name, startTime, endTime, date });

    res.status(200).json({ message: "Shift updated successfully", shift });
  } catch (error) {
    console.error("Error updating shift:", error);
    res.status(500).json({ message: "Server error while updating shift" });
  }
};

// ✅ Delete a shift
exports.deleteShift = async (req, res) => {
  try {
    const { id } = req.params;

    const shift = await Shift.findByPk(id);
    if (!shift) {
      return res.status(404).json({ message: "Shift not found" });
    }

    await shift.destroy();
    res.status(200).json({ message: "Shift deleted successfully" });
  } catch (error) {
    console.error("Error deleting shift:", error);
    res.status(500).json({ message: "Server error while deleting shift" });
  }
};

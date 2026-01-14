const sequelize = require("../config/db");

const User = require("./User"); // ✅ Import User first
const Shift = require("./Shift"); // ✅ Import Shift second
const WorkerShift = require("./WorkerShift");
const Attendance = require("./Attendance"); // ✅ Import Attendance last
const Issue = require("./Issue");
const Alert = require("./Alert");
const ShiftReport = require('./ShiftReport');

// Define relationships
User.hasMany(WorkerShift, { foreignKey: "workerId", onDelete: "CASCADE" });
WorkerShift.belongsTo(User, { as: "worker", foreignKey: "workerId" }); 


Shift.hasMany(WorkerShift, { foreignKey: "shiftId", onDelete: "CASCADE" });
WorkerShift.belongsTo(Shift, { foreignKey: "shiftId" });

Attendance.belongsTo(User, { as: "workerInfo", foreignKey: "workerId" }); // ✅ Unique alias
Attendance.belongsTo(Shift, { as: "shiftInfo", foreignKey: "shiftId" }); // ✅ Unique alias

Shift.hasMany(Attendance, { as: "attendanceRecords", foreignKey: "shiftId" });
Shift.belongsTo(User, { as: "supervisor", foreignKey: "supervisorId" });

Alert.belongsTo(User, { foreignKey: 'managerId', as: 'manager' });  
User.hasMany(Alert, { foreignKey: 'managerId', as: 'alerts' });

// Many-to-Many: Shifts <-> Workers via WorkerShift
User.belongsToMany(Shift, {
  through: WorkerShift,
  as: "assignedShifts", // For reverse lookup if needed
  foreignKey: "workerId",
});

Shift.belongsToMany(User, {
  through: WorkerShift,
  as: "workers", // ✅ This alias must match the one used in include
  foreignKey: "shiftId",
});

const syncDatabase = async () => {
  try {
    console.log("🔄 Synchronizing database...");
    await sequelize.sync({ alter: true });
    console.log("✅ Database synchronized successfully");
  } catch (error) {
    console.error("❌ Database synchronization failed:", error);
  }
};

syncDatabase();

module.exports = { sequelize, User, Shift, WorkerShift, Attendance, Issue, Alert, ShiftReport };

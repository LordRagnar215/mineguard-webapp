const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");
const User = require("./User");
const Shift = require("./Shift");

const WorkerShift = sequelize.define("WorkerShift", {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  shiftId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: { model: Shift, key: "id" },
  },
  workerId: { 
    type: DataTypes.UUID,
    allowNull: false,
    references: { model: User, key: "id" },
  },
  role: {
    type: DataTypes.ENUM("worker"),
    allowNull: false,
  },
}, { timestamps: true });

// ✅ Relationships
Shift.hasMany(WorkerShift, { foreignKey: "shiftId", onDelete: "CASCADE", as: "assignedWorkers" });
WorkerShift.belongsTo(Shift, { foreignKey: "shiftId", as: "Shift" }); // ❌ Was "shiftDetails", now "Shift"

User.hasMany(WorkerShift, { foreignKey: "workerId", onDelete: "CASCADE" });
WorkerShift.belongsTo(User, { foreignKey: "workerId" });

module.exports = WorkerShift;

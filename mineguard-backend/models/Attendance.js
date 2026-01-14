const { Model, DataTypes } = require("sequelize");
const sequelize = require("../config/db");
const User = require("./User");
const Shift = require("./Shift");


class Attendance extends Model {}

Attendance.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    workerId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: "Users", key: "id" },
      onDelete: "CASCADE",
    },
    shiftId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: "Shifts", key: "id" },
      onDelete: "CASCADE",
    },
    status: {
      type: DataTypes.ENUM("present", "absent"),
      allowNull: false,
      defaultValue: "absent",
    },
    timestamp: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  { sequelize, modelName: "Attendance", tableName: "Attendance", timestamps: true }
);

// ✅ Check if models are correctly imported before defining associations
if (!User || !User.prototype instanceof Model) {
  throw new Error("❌ User model is not properly imported");
}

if (!Shift || !Shift.prototype instanceof Model) {
  throw new Error("❌ Shift model is not properly imported");
}

Attendance.belongsTo(Shift, { as: "shiftDetails", foreignKey: "shiftId" });
Attendance.belongsTo(User, { as: "workerAttendance", foreignKey: "workerId" });

module.exports = Attendance;

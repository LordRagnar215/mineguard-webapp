const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");
const User = require("./User");
const Shift = require("./Shift");

const Issue = sequelize.define("Issue", {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  supervisorId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: { model: "Users", key: "id" },
  },
  shiftId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: { model: "Shifts", key: "id" },
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  priority: {
    type: DataTypes.ENUM("low", "medium", "high"),
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM("pending", "resolved"),
    defaultValue: "pending",
  },
});

Issue.belongsTo(User, { foreignKey: "supervisorId", as: "supervisor" });
Issue.belongsTo(Shift, { foreignKey: "shiftId", as: "shift" });

module.exports = Issue;
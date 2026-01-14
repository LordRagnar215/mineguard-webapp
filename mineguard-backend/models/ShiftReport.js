const { Model, DataTypes } = require("sequelize");
const sequelize = require("../config/db");
const Shift = require("./Shift");
const User = require("./User");

class ShiftReport extends Model {}

ShiftReport.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      allowNull: false,
      primaryKey: true,
    },
    shiftId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: Shift, key: "id" },
      onDelete: "CASCADE",
    },
    supervisorId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: User, key: "id" },
      onDelete: "CASCADE",
    },
    summary: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    issues: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    recommendations: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
  },
  {
    sequelize,
    modelName: "ShiftReport",
    tableName: "ShiftReports",
  }
);

// Relationships 
ShiftReport.belongsTo(Shift, { foreignKey: "shiftId", as: "shift" });
ShiftReport.belongsTo(User, { foreignKey: "supervisorId", as: "supervisor" });

module.exports = ShiftReport;

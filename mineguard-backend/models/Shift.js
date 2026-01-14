const { Model, DataTypes } = require("sequelize");
const sequelize = require("../config/db");
const User = require("./User"); // Ensure User is imported before using it

class Shift extends Model {}

Shift.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      allowNull: false,
      primaryKey: true,
    },
    name: { type: DataTypes.STRING, allowNull: false },
    startTime: { type: DataTypes.TIME, allowNull: false },
    endTime: { type: DataTypes.TIME, allowNull: false },
    date: { type: DataTypes.DATEONLY, allowNull: false },
    location: { type: DataTypes.STRING, allowNull: true },
    supervisorId: { 
      type: DataTypes.UUID, 
      allowNull: true,
      references: { model: User, key: "id" }, 
      onDelete: "CASCADE"
    },
  },
  { sequelize, modelName: "Shift", tableName: "Shifts" }
);

// ✅ Ensure `Shift` is exported properly
module.exports = Shift;

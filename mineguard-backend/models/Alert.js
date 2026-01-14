const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Alert = sequelize.define(
  "Alert",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    managerId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: "managerid", 
    },
    message: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    priority: {
      type: DataTypes.ENUM("low", "medium", "high"),
      allowNull: false,
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      field: "createdat", 
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      field: "updatedat", 
    },
    status: {
      type: DataTypes.ENUM("active", "resolved"),
      allowNull: false,
      defaultValue: "active", 
    }
  },
  {
    timestamps: true,
    tableName: "Alerts", 
  }
);

module.exports = Alert;

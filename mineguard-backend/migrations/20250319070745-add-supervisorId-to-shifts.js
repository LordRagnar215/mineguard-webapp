module.exports = {
  up: async (queryInterface, Sequelize) => {
    return queryInterface.addColumn("Shifts", "supervisorId", {
      type: Sequelize.UUID,
      allowNull: true, // Supervisor is optional
      references: {
        model: "Users",
        key: "id",
      },
      onUpdate: "CASCADE",
      onDelete: "SET NULL",
    });
  },
  down: async (queryInterface, Sequelize) => {
    return queryInterface.removeColumn("Shifts", "supervisorId");
  },
};

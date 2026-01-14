module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn("Attendance", "supervisorId", {
      type: Sequelize.UUID,
      allowNull: false,
      references: {
        model: "Users", // Table name in DB (plural form)
        key: "id",
      },
      onDelete: "CASCADE",
    });
  },
  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn("Attendance", "supervisorId");
  },
};

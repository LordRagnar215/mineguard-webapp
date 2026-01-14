module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn("Shifts", "shiftDetails", {
      type: Sequelize.STRING,
      allowNull: false,
      defaultValue: "General Shift", // Default value to avoid null issues
    });
  },

  down: async (queryInterface) => {
    await queryInterface.removeColumn("Shifts", "shiftDetails");
  }
};

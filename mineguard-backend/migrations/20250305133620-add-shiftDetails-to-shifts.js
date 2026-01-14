module.exports = {
  up: async (queryInterface, Sequelize) => {
    return queryInterface.addColumn("Shifts", "shiftDetails", {
      type: Sequelize.STRING,
      allowNull: true, // Change to false if required
    });
  },

  down: async (queryInterface, Sequelize) => {
    return queryInterface.removeColumn("Shifts", "shiftDetails");
  },
};

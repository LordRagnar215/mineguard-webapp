module.exports = {
  up: async (queryInterface, Sequelize) => {
    const queryInterfaceCheck = await queryInterface.sequelize.query(
      `SELECT 1 FROM pg_type WHERE typname = 'enum_Alerts_target';`
    );

    if (queryInterfaceCheck[0].length === 0) {
      await queryInterface.addColumn("Alerts", "target", {
        type: Sequelize.ENUM("all", "workers", "supervisors"),
        defaultValue: "all",
      });
    }
  },
  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn("Alerts", "target");
  },
};

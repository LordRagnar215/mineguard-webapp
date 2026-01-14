module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.sequelize.query(
      `DO $$ BEGIN 
        CREATE TYPE "public"."enum_Issues_priority" AS ENUM('low', 'medium', 'high'); 
      EXCEPTION 
        WHEN duplicate_object THEN null; 
      END $$;`
    );

    await queryInterface.addColumn("Issues", "priority", {
      type: Sequelize.ENUM("low", "medium", "high"),
      allowNull: false,
      defaultValue: "medium",
    });
  },

  down: async (queryInterface) => {
    await queryInterface.removeColumn("Issues", "priority");
    await queryInterface.sequelize.query(`DROP TYPE IF EXISTS "public"."enum_Issues_priority" CASCADE;`);
  },
};

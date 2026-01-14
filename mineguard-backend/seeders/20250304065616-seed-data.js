const { v4: uuidv4 } = require("uuid");
const bcrypt = require("bcryptjs");

module.exports = {
  up: async (queryInterface) => {
    const hashedPassword = await bcrypt.hash("password123", 10);

    // Insert Users (1 Supervisor, 3 Workers)
    await queryInterface.bulkInsert("Users", [
      { id: uuidv4(), name: "Supervisor", email: "supervisor@mineguard.com", password: hashedPassword, role: "supervisor", createdAt: new Date(), updatedAt: new Date() },
      { id: uuidv4(), name: "Worker 1", email: "worker1@mineguard.com", password: hashedPassword, role: "worker", createdAt: new Date(), updatedAt: new Date() },
      { id: uuidv4(), name: "Worker 2", email: "worker2@mineguard.com", password: hashedPassword, role: "worker", createdAt: new Date(), updatedAt: new Date() },
      { id: uuidv4(), name: "Worker 3", email: "worker3@mineguard.com", password: hashedPassword, role: "worker", createdAt: new Date(), updatedAt: new Date() }
    ]);

    // Insert Shifts
   await queryInterface.bulkInsert("Shifts", [
  {
    id: "5bbbb590-c9dd-4a47-8321-dac96a07b464",
    shiftDetails: "Morning Shift",
    location: "Mine Sector A",
    startTime: new Date("2025-03-04T07:00:00Z"), // ✅ Full timestamp
    endTime: new Date("2025-03-04T15:00:00Z"),   // ✅ Full timestamp
    createdAt: new Date(),
    updatedAt: new Date()
  }
]);



    

    console.log("✅ Seed data inserted successfully.");
  },

  down: async (queryInterface) => {
    await queryInterface.bulkDelete("Users", null, {});
    await queryInterface.bulkDelete("Shifts", null, {});
    console.log("🚀 Seed data removed.");
  }
};

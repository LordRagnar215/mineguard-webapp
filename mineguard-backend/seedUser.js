const { User } = require("./models");
const bcrypt = require("bcrypt");

const seedUsers = async () => {
  try {
    await User.create({
      name: "Supervisor",
      email: "supervisor@mineguard.com",
      password: await bcrypt.hash("password123", 10), // Hash the password
      role: "supervisor", // Ensure this column is included
    });

    console.log("✅ User seeding successful.");
  } catch (error) {
    console.error("❌ Error seeding users:", error);
  }
};

seedUsers();

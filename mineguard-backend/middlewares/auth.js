const jwt = require("jsonwebtoken");
require("dotenv").config();

module.exports = (roles = []) => (req, res, next) => {
  try {
    console.log("🔍 Incoming Request:", req.method, req.url);
    console.log("📌 Request Headers:", req.headers);

    let token = req.headers.authorization?.split(" ")[1] || req.cookies?.token;
    console.log("🔑 Extracted Token:", token);

    if (!token) {
      console.log("❌ No token found in request.");
      return res.status(401).json({ message: "Unauthorized: No token provided" });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    console.log("✅ Decoded User:", decoded);

    // Role-based access control
    if (roles.length && !roles.includes(decoded.role)) {
      console.log("❌ User does not have required role:", decoded.role);
      return res.status(403).json({ message: "Forbidden: Insufficient privileges" });
    }

    console.log("✅ Authentication successful, proceeding to next middleware.");
    next();
  } catch (error) {
    console.error("❌ Auth Middleware Error:", error.message);
    res.status(401).json({ message: error.message });
  }
};

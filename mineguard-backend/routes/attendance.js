const express = require("express");
const { markAttendance, getWorkerAttendance, getShiftAttendance } = require("../controllers/attendanceController");
const authMiddleware = require("../middlewares/auth");

const router = express.Router();

//  Only Supervisors can mark attendance
router.post("/", authMiddleware(["supervisor"]), markAttendance);

//  Get a worker's attendance
router.get("/worker/:workerId", authMiddleware(["supervisor", "manager"]), getWorkerAttendance);

//  Get shift-wise attendance
router.get("/shift/:shiftId", authMiddleware(["supervisor", "manager"]), getShiftAttendance);

module.exports = router;

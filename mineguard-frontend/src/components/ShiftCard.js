import React, { useEffect, useState } from "react";
import axios from "axios";

const ShiftCard = ({ shift }) => {
  const [attendanceMarked, setAttendanceMarked] = useState(false);

  useEffect(() => {
    // Fetch attendance status for the shift
    axios
      .get(`/api/attendance/check?shiftId=${shift.id}`)
      .then((response) => {
        if (response.data.attendanceMarked) {
          setAttendanceMarked(true);
        }
      })
      .catch((error) => console.error("Error fetching attendance status:", error));
  }, [shift.id]);

  return (
    <div
      className={`p-4 border rounded-md shadow-md ${
        attendanceMarked ? "bg-green-500 text-white" : "bg-gray-100"
      }`}
    >
      <h3 className="text-lg font-bold">{shift.name}</h3>
      <p>Time: {shift.startTime} - {shift.endTime}</p>
      <p>Location: {shift.location}</p>
      {attendanceMarked && <p className="text-sm">Attendance Marked ✅</p>}
    </div>
  );
};

export default ShiftCard;

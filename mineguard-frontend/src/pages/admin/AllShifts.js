import DashboardLayout from "../../components/DashboardLayout";
import ShiftSchedule from "../../components/ShiftSchedule";

const AllShifts = () => {
  return (
    <DashboardLayout role="admin">
      
      {/* Shift Schedule Component */}
      <div className="px-4">
        <ShiftSchedule />
      </div>
    </DashboardLayout>
  );
};

export default AllShifts;

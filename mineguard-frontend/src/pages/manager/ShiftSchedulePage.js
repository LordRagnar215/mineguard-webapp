import DashboardLayout from "../../components/DashboardLayout";
import ShiftSchedule from "../../components/ShiftSchedule";

const ShiftSchedulePage = () => {
  return (
    <DashboardLayout role="manager">
      
      {/* Shift Schedule Component */}
      <div className="px-4">
        <ShiftSchedule />
      </div>
    </DashboardLayout>
  );
};

export default ShiftSchedulePage;

import { MyProfile } from "@/components/employee/MyProfile";

export default function EmployeeProfilePage() {
  return <MyProfile leaveHref="/employee/leave-requests" payrollHref="/employee/payroll" />;
}

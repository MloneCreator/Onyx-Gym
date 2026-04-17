import { Outlet } from "react-router-dom";
import StudentSidebar from "./StudentSidebar";

export default function StudentLayout() {
  return (
    <div className="flex min-h-[calc(100vh-64px)]">
      <StudentSidebar />
      <main className="flex-1 p-8 bg-[#0F0F10]">
        <div className="max-w-6xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

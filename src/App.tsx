import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider, useAuth } from "@/components/AuthProvider";
import { supabase } from "@/lib/supabase";
import Home from "./pages/Home";
import Plans from "./pages/Plans";
import Workout from "./pages/Workout";
import Contact from "./pages/Contact";
import Navbar from "./components/Navbar";
import DashboardLayout from "./components/dashboard/DashboardLayout";
import Overview from "./pages/dashboard/Overview";
import Students from "./pages/dashboard/Students";
import Payments from "./pages/dashboard/Payments";
import Messages from "./pages/dashboard/Messages";
import DashboardPlans from "./pages/dashboard/Plans";
import DashboardSettings from "./pages/dashboard/Settings";
import StudentLayout from "./components/student/StudentLayout";
import StudentOverview from "./pages/student/StudentOverview";
import WorkoutPlan from "./pages/student/WorkoutPlan";
import Progress from "./pages/student/Progress";
import Profile from "./pages/student/Profile";
import Chat from "./pages/student/Chat";
import { ProtectedRoute } from "./components/ProtectedRoute";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-background font-sans antialiased">
          <Navbar />
          <main className="container mx-auto px-4 py-8">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/plans" element={<Plans />} />
              <Route path="/workout" element={<Workout />} />
              <Route path="/contact" element={<Contact />} />
              
              {/* Owner Dashboard Routes */}
              <Route element={<ProtectedRoute adminOnly />}>
                <Route path="/dashboard" element={<DashboardLayout />}>
                  <Route index element={<Overview />} />
                  <Route path="students" element={<Students />} />
                  <Route path="messages" element={<Messages />} />
                  <Route path="payments" element={<Payments />} />
                  <Route path="plans" element={<DashboardPlans />} />
                  <Route path="settings" element={<DashboardSettings />} />
                </Route>
              </Route>

              {/* Student Portal Routes */}
              <Route element={<ProtectedRoute />}>
                <Route path="/student" element={<StudentLayout />}>
                  <Route index element={<StudentOverview />} />
                  <Route path="workout" element={<WorkoutPlan />} />
                  <Route path="progress" element={<Progress />} />
                  <Route path="contact" element={<Chat />} />
                  <Route path="profile" element={<Profile />} />
                </Route>
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Toaster />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

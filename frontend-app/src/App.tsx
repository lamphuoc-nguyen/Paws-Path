import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ToastProvider } from "./components/ui/Toast";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import LiveClassGate from "./components/auth/LiveClassGate";

// Public pages
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import SelectRole from "./pages/SelectRole";
import RegisterParent from "./pages/RegisterParent";
import RegisterSchool from "./pages/RegisterSchool";

const ParentDashboard = lazy(() => import("./pages/ParentDashboard"));
const PaymentResult = lazy(() => import("./pages/PaymentResult"));
const SchoolDashboard = lazy(() => import("./pages/SchoolDashboard"));
const MapContainer = lazy(() => import("./components/MapContainer"));

// Teacher and school pages
const TeacherDashboard = lazy(() => import("./pages/TeacherDashboard"));
const ClassManagement = lazy(() => import("./pages/ClassManagement"));
const TeacherProfile = lazy(() => import("./pages/TeacherProfile"));
const StudentDirectory = lazy(() => import("./pages/StudentDirectory"));
const SchoolProfile = lazy(() => import("./pages/SchoolProfile"));
const MapSlideshow = lazy(() => import("./pages/MapSlideshow"));
const Assignments = lazy(() => import("./pages/Assignments"));
const AdminAnalytics = lazy(() => import("./pages/AdminAnalytics"));

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
        <Suspense fallback={<div role="status" className="flex min-h-screen items-center justify-center text-lg font-semibold text-[#002DAC]">Loading…</div>}>
        <Routes>
          <Route path="/" element={<Landing />} />

          <Route path="/login" element={<Login />} />
          {/* VNPay return URL (vnpay.return-url); public, the backend verifies the signed query */}
          <Route path="/payment/result" element={<PaymentResult />} />

          <Route path="/register" element={<SelectRole />} />

          <Route path="/register/parent" element={<RegisterParent />} />

          <Route path="/register/school" element={<RegisterSchool />} />

          {/* TEACHER & SCHOOL ROUTES */}
          <Route path="/teacher-dashboard" element={<ProtectedRoute roles={["TEACHER"]}><TeacherDashboard /></ProtectedRoute>} />
          <Route path="/class-management" element={<ProtectedRoute roles={["TEACHER", "SCHOOL"]}><ClassManagement /></ProtectedRoute>} />
          <Route path="/assignments" element={<ProtectedRoute roles={["TEACHER"]}><Assignments /></ProtectedRoute>} />
          <Route path="/teacher" element={<ProtectedRoute roles={["TEACHER"]}><TeacherProfile /></ProtectedRoute>} />
          <Route path="/student" element={<ProtectedRoute roles={["TEACHER", "SCHOOL"]}><StudentDirectory /></ProtectedRoute>} />
          <Route path="/3d-map" element={<ProtectedRoute roles={["TEACHER"]}><MapSlideshow /></ProtectedRoute>} />
          <Route path="/school-profile" element={<ProtectedRoute roles={["TEACHER", "SCHOOL"]}><SchoolProfile /></ProtectedRoute>} />

          <Route
            path="/parent"
            element={
              <ProtectedRoute roles={["PARENT"]}>
                <ParentDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/school"
            element={
              <ProtectedRoute roles={["SCHOOL"]}>
                <SchoolDashboard />
              </ProtectedRoute>
            }
          />

          <Route path="/map" element={<ProtectedRoute><LiveClassGate><MapContainer /></LiveClassGate></ProtectedRoute>} />

          <Route path="/admin" element={<ProtectedRoute roles={["ADMIN"]}><AdminAnalytics /></ProtectedRoute>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </Suspense>
      </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;

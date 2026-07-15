import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/auth/ProtectedRoute";

// Public pages
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import SelectRole from "./pages/SelectRole";
import RegisterParent from "./pages/RegisterParent";
import RegisterSchool from "./pages/RegisterSchool";

import ParentDashboard from "./pages/ParentDashboard";
import SchoolDashboard from "./pages/SchoolDashboard";
import MapContainer from "./components/MapContainer";

// Teacher and school pages
import TeacherDashboard from "./pages/TeacherDashboard";
import ClassManagement from "./pages/ClassManagement";
import TeacherProfile from "./pages/TeacherProfile";
import StudentDirectory from "./pages/StudentDirectory";
import SchoolProfile from "./pages/SchoolProfile";
import MapSlideshow from "./pages/MapSlideshow";
import Assignments from "./pages/Assignments";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Landing />} />

          <Route path="/login" element={<Login />} />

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

          <Route path="/map" element={<ProtectedRoute><MapContainer /></ProtectedRoute>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;

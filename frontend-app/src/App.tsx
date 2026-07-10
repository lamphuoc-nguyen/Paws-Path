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
import TeacherDashboard from "./pages/TeacherDashboard";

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
      <Routes>
        {/* Map routes */}


        {/* Teacher and school routes */}

      </Routes>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Landing />} />

          <Route path="/login" element={<Login />} />

          <Route path="/register" element={<SelectRole />} />

          <Route path="/register/parent" element={<RegisterParent />} />

          <Route path="/register/school" element={<RegisterSchool />} />

          <Route path="/teacher-dashboard" element={<TeacherDashboard />} />
          <Route path="/class-management" element={<ClassManagement />} />
          <Route path="/assignments" element={<Assignments />} />
          <Route path="/teacher" element={<TeacherProfile />} />
          <Route path="/student" element={<StudentDirectory />} />
          <Route path="/school-profile" element={<SchoolProfile />} />
          <Route path="/3d-map" element={<MapSlideshow />} />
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

          <Route
            path="/teacher"
            element={
              <ProtectedRoute roles={["TEACHER"]}>
                <TeacherDashboard />
              </ProtectedRoute>
            }
          />

          <Route path="/map" element={<MapContainer />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;

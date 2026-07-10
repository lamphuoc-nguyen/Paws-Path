import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/auth/ProtectedRoute";

import Landing from "./pages/Landing";
import Login from "./pages/Login";
import SelectRole from "./pages/SelectRole";
import RegisterParent from "./pages/RegisterParent";
import RegisterSchool from "./pages/RegisterSchool";

import ParentDashboard from "./pages/ParentDashboard";
import SchoolDashboard from "./pages/SchoolDashboard";
import TeacherDashboard from "./pages/TeacherDashboard";

import MapContainer from "./components/MapContainer";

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
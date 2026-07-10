


import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// Public pages
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import SelectRole from "./pages/SelectRole";
import RegisterParent from "./pages/RegisterParent";
import RegisterSchool from "./pages/RegisterSchool";

// Components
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
        {/* Public routes */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<SelectRole />} />
        <Route path="/register/parent" element={<RegisterParent />} />
        <Route path="/register/school" element={<RegisterSchool />} />

        {/* Map routes */}
        <Route path="/map" element={<MapContainer />} />
        <Route path="/3d-map" element={<MapSlideshow />} />

        {/* Teacher and school routes */}
        <Route path="/teacher-dashboard" element={<TeacherDashboard />} />
        <Route path="/class-management" element={<ClassManagement />} />
        <Route path="/assignments" element={<Assignments />} />
        <Route path="/teacher" element={<TeacherProfile />} />
        <Route path="/student" element={<StudentDirectory />} />
        <Route path="/school-profile" element={<SchoolProfile />} />

        {/* Unknown routes redirect to home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

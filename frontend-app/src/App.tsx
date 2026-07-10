import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Landing from "./pages/Landing";
import Login from "./pages/Login";
import SelectRole from "./pages/SelectRole";
import RegisterParent from "./pages/RegisterParent";
import RegisterSchool from "./pages/RegisterSchool";
import MapContainer from "./components/MapContainer";
import TeacherDashboard from "./pages/TeacherDashboard";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Landing page */}
        <Route path="/" element={<Landing />} />

        {/* Auth pages */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<SelectRole />} />
        <Route path="/register/parent" element={<RegisterParent />} />
        <Route path="/register/school" element={<RegisterSchool />} />

        {/* Map page */}
        <Route path="/map" element={<MapContainer />} />
        
        {/* Dashboard pages */}
        <Route path="/teacher-dashboard" element={<TeacherDashboard />} />

        {/* Nếu nhập sai route thì quay về home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
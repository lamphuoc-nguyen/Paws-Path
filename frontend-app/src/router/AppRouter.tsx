import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Import pages
import Landing from '../pages/Landing';
import Login from '../pages/Login';
import RegisterParent from '../pages/RegisterParent';
import RegisterSchool from '../pages/RegisterSchool';
import MapContainer from '../components/MapContainer';
import SelectRole from "../pages/SelectRole";
import TeacherDashboard from '../pages/TeacherDashboard';
import ClassManagement from '../pages/ClassManagement';
import TeacherProfile from '../pages/TeacherProfile';
import StudentDirectory from '../pages/StudentDirectory';
import SchoolProfile from '../pages/SchoolProfile';
import MapSlideshow from '../pages/MapSlideshow';
import Assignments from '../pages/Assignments';

export default function AppRouter() {
    return (
        <Router>
            <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Landing />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<SelectRole />} />

                <Route
                    path="/register/parent"
                    element={<RegisterParent />}
                />

                <Route
                    path="/register/school"
                    element={<RegisterSchool />}
                />
                <Route path="/map" element={<MapContainer />} />
                <Route path="/3d-map" element={<MapSlideshow />} />
                <Route path="/teacher-dashboard" element={<TeacherDashboard />} />
                <Route path="/class-management" element={<ClassManagement />} />
                <Route path="/assignments" element={<Assignments />} />
                <Route path="/teacher" element={<TeacherProfile />} />
                <Route path="/student" element={<StudentDirectory />} />
                <Route path="/school-profile" element={<SchoolProfile />} />

                {/* Redirect unknown routes to home */}
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </Router>
    );
}
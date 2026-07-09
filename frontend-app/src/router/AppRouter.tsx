import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Import pages
import Landing from '../pages/Landing';
import Login from '../pages/Login';
import RegisterParent from '../pages/RegisterParent';
import RegisterSchool from '../pages/RegisterSchool';
import MapContainer from '../components/MapContainer';
import SelectRole from "../pages/SelectRole";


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

                {/* Redirect unknown routes to home */}
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </Router>
    );
}

import { Route, Routes } from "react-router";

import AppLayout from "@/components/AppLayout";
import Dashboard from "@/pages/Dashboard";
import HealthProfile from "@/pages/HealthProfile";
import Home from "@/pages/Home";
import Login from "@/pages/Login";
import MedicalRecords from "@/pages/MedicalRecords";
import Medications from "@/pages/Medications";
import MyAccount from "@/pages/MyAccount";
import NotFound from "@/pages/NotFound";
import Register from "@/pages/Register";
import GuestRoute from "@/routes/GuestRoute";
import ProtectedRoute from "@/routes/ProtectedRoute";

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<Home />} />

      {/* Guest-only routes */}
      <Route element={<GuestRoute />}>
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
      </Route>

      {/* Protected routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout title="My Account" showLogout={false} />}>
          <Route path="/my-account" element={<MyAccount />} />
        </Route>
        <Route element={<AppLayout title="Medical Records" />}>
          <Route path="/medical-records" element={<MedicalRecords />} />
        </Route>
        <Route element={<AppLayout title="Dashboard" />}>
          <Route path="/dashboard" element={<Dashboard />} />
        </Route>
        <Route element={<AppLayout title="Health Profile" />}>
          <Route path="/health-profile" element={<HealthProfile />} />
        </Route>
        <Route element={<AppLayout title="Medications" />}>
          <Route path="/medications" element={<Medications />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRoutes;

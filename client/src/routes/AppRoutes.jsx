import { Routes, Route } from "react-router-dom";
import LandingPage from "../pages/LandingPage";
import LoginRegister from "../pages/LoginRegister";
import Onboarding1 from "../pages/Onboarding1";
import Onboarding2 from "../pages/Onboarding2";
import Onboarding3 from "../pages/Onboarding3";
import Onboarding4 from "../pages/Onboarding4";
import Dashboard from "../pages/Dashboard";
import TrialResults from "../pages/TrialResults";
import TrialDetail from "../pages/TrialDetail";
import Watchlist from "../pages/Watchlist";
import Profile from "../pages/Profile";
import AdminUsers from "../pages/AdminUsers";
import AdminLogs from "../pages/AdminLogs";
import ProtectedRoute from "./ProtectedRoute";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/auth" element={<LoginRegister />} />
      <Route path="/onboarding1" element={<ProtectedRoute><Onboarding1 /></ProtectedRoute>} />
      <Route path="/onboarding2" element={<ProtectedRoute><Onboarding2 /></ProtectedRoute>} />
      <Route path="/onboarding3" element={<ProtectedRoute><Onboarding3 /></ProtectedRoute>} />
      <Route path="/onboarding4" element={<ProtectedRoute><Onboarding4 /></ProtectedRoute>} />
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/trials" element={<ProtectedRoute><TrialResults /></ProtectedRoute>} />
      <Route path="/trials/:id" element={<ProtectedRoute><TrialDetail /></ProtectedRoute>} />
      <Route path="/watchlist" element={<ProtectedRoute><Watchlist /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
      <Route path="/admin/users" element={<AdminUsers />} />
      <Route path="/admin/logs" element={<AdminLogs />} />
    </Routes>
  );
}
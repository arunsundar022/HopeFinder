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

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/auth" element={<LoginRegister />} />
      <Route path="/onboarding1" element={<Onboarding1 />} />
      <Route path="/onboarding2" element={<Onboarding2 />} />
      <Route path="/onboarding3" element={<Onboarding3 />} />
      <Route path="/onboarding4" element={<Onboarding4 />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/trials" element={<TrialResults />} />
      <Route path="/trials/:id" element={<TrialDetail />} />
      <Route path="/watchlist" element={<Watchlist />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/admin/users" element={<AdminUsers />} />
      <Route path="/admin/logs" element={<AdminLogs />} />
    </Routes>
  );
}
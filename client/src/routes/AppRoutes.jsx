import { Routes, Route } from "react-router-dom";
import LandingPage from "../pages/LandingPage";
import LoginRegister from "../pages/LoginRegister";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/auth" element={<LoginRegister />} />
    </Routes>
  );
}
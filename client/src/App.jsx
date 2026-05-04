import { BrowserRouter } from "react-router-dom";
import AppRoutes from "./routes/AppRoutes";
import { AuthProvider } from "./context/AuthContext";
import { ToastProvider } from "./components/Toast";
import { SkeletonStyles } from "./components/Skeleton";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <SkeletonStyles />
          <AppRoutes />
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ClientAuthProvider } from "./context/ClientAuthContext";
import Navbar from "./components/Navbar";
import Landing from "./pages/Landing";
import ClientRegister from "./pages/ClientRegister";
import ClientLogin from "./pages/ClientLogin";
import ClientDashboard from "./pages/ClientDashboard";
import AuthenticatedClientDashboard from "./pages/AuthenticatedClientDashboard";
import ClientProtectedRoute from "./auth/ClientProtectedRoute";
import IntegrationGuide from "./pages/IntegrationGuide";
import TokenPlayground from "./pages/TokenPlayground";
import ApplicationUsers from "./pages/ApplicationUsers";

export default function App() {
  return (
    <BrowserRouter>
      <ClientAuthProvider>
        <Navbar />
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/register-client" element={<ClientRegister />} />
          <Route path="/client-login" element={<ClientLogin />} />
          <Route path="/dashboard" element={<ClientDashboard />} />
          
          {/* Protected Client Routes */}
          <Route 
            path="/client-dashboard" 
            element={
              <ClientProtectedRoute>
                <AuthenticatedClientDashboard />
              </ClientProtectedRoute>
            } 
          />
          <Route 
            path="/application/:clientId/users" 
            element={
              <ClientProtectedRoute>
                <ApplicationUsers />
              </ClientProtectedRoute>
            } 
          />
          
          <Route path="/integration-guide" element={<IntegrationGuide />} />
          <Route path="/token-playground" element={<TokenPlayground />} />
        </Routes>
      </ClientAuthProvider>
    </BrowserRouter>
  );
}

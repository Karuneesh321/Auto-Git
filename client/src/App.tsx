import { useQuery } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AppShell } from "./components/AppShell";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { api } from "./lib/api";
import { useRealtime } from "./hooks/useRealtime";
import { Activity } from "./pages/Activity";
import { AuthCallback } from "./pages/AuthCallback";
import { Dashboard } from "./pages/Dashboard";
import { Login } from "./pages/Login";
import { Repositories } from "./pages/Repositories";
import { Rules } from "./pages/Rules";
import { Settings } from "./pages/Settings";
import { getToken } from "./lib/auth";

const AppRoutes = () => {
  const { data } = useQuery({
    queryKey: ["me"],
    queryFn: async () => (await api.get("/auth/me")).data.user as { id: string },
    enabled: Boolean(getToken()),
    retry: false
  });
  useRealtime(data?.id);

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/auth/callback" element={<AuthCallback />} />
      <Route path="/" element={<ProtectedRoute><AppShell /></ProtectedRoute>}>
        <Route index element={<Dashboard />} />
        <Route path="repositories" element={<Repositories />} />
        <Route path="rules" element={<Rules />} />
        <Route path="activity" element={<Activity />} />
        <Route path="settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export const App = () => (
  <BrowserRouter>
    <AppRoutes />
    <Toaster position="top-right" />
  </BrowserRouter>
);

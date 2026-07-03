import type { ReactElement } from "react";
import { Navigate } from "react-router-dom";
import { getToken } from "../lib/auth";

export const ProtectedRoute = ({ children }: { children: ReactElement }) => {
  return getToken() ? children : <Navigate to="/login" replace />;
};

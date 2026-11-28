import React from "react";
import { Navigate } from "react-router-dom";
import { useTactixStore } from "../store/useTactixStore";

export default function ProtectedRoute({ children, requireAuth = false }) {
  const token = useTactixStore((s) => s.token);
  if (requireAuth && !token) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

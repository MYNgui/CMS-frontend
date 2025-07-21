// src/components/Common/ProtectedRoute.jsx
import React from "react";
import { Navigate } from "react-router-dom";
import * as jwtDecode from "jwt-decode";

const ProtectedRoute = ({ allowedRoles = [], children }) => {
  const token = localStorage.getItem("token");

  if (!token) return <Navigate to="/login" replace />;

  try {
    const decoded = jwtDecode.jwtDecode(token);
    const userRole = decoded.userDetails.roleCode;

    if (allowedRoles.length === 0 || allowedRoles.includes(userRole)) {
      return children;
    } else {
      return <div style={{ padding: 32 }}><h2>🚫 Access Denied</h2><p>You don’t have permission to access this page.</p></div>;
    }
  } catch (error) {
    localStorage.removeItem("token");
    return <Navigate to="/login" replace />;
  }
};

export default ProtectedRoute;

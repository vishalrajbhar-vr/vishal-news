import React from "react";
import { Navigate, useLocation } from "react-router-dom";

import {
  clearAuthData,
  getAuthToken,
  isSuperAdmin,
} from "../utils/auth";

// PROTECTED ROUTE

const ACCESS_DENIED_MESSAGE =
  "Access denied. Only Super Admin can access the dashboard.";

function ProtectedRoute({ children }) {
  const location = useLocation();

  const token = getAuthToken();

  if (!token) {
    return (
      <Navigate
        to="/login"
        state={{
          from: location.pathname,
          message: "Please login to continue.",
        }}
        replace
      />
    );
  }

  if (!isSuperAdmin()) {
    clearAuthData();

    return (
      <Navigate
        to="/login"
        state={{ message: ACCESS_DENIED_MESSAGE }}
        replace
      />
    );
  }

  return children;
}

export { ACCESS_DENIED_MESSAGE };

export default ProtectedRoute;
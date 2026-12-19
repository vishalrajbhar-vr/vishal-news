import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import ProtectedRoute from "./ProtectedRoute";

const Login = lazy(() => import("../pages/Auth/Login"));
const ForgotPassword = lazy(() =>
  import("../pages/Auth/ForgotPassword")
);
const NewPassword = lazy(() =>
  import("../pages/Auth/NewPassword")
);
const SuperAdminRouter = lazy(() => import("./SuperAdminRouter"));

// APP ROUTES

function AppRoutes() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-sm text-ink-500">
          Loading...
        </div>
      }
    >
      <Routes>
        {/* Auth Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Navigate to="/login" replace />} />

        <Route
          path="/forgot-password"
          element={<ForgotPassword />}
        />

        <Route
          path="/new-password"
          element={<NewPassword />}
        />

        {/* Super Admin (protected) */}
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute>
              <SuperAdminRouter />
            </ProtectedRoute>
          }
        />

        {/* Legacy path redirect */}
        <Route
          path="/super_admin/*"
          element={<Navigate to="/admin/dashboard" replace />}
        />

        {/* Fallback */}
        <Route
          path="*"
          element={<Navigate to="/login" replace />}
        />
      </Routes>
    </Suspense>
  );
}

export default AppRoutes;
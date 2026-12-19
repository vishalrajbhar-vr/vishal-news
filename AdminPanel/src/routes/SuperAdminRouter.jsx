import { lazy } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import SuperAdminLayout from "../layouts/SuperAdminLayout";

const Dashboard = lazy(() => import("../pages/super-admin/Dashboard"));
const NewsManagement = lazy(() =>
  import("../pages/super-admin/NewsManagement")
);
const NewsCreate = lazy(() => import("../pages/super-admin/NewsCreate"));
const NewsEdit = lazy(() => import("../pages/super-admin/NewsEdit"));
const Analytics = lazy(() => import("../pages/super-admin/Analytics"));
const Notifications = lazy(() =>
  import("../pages/super-admin/Notifications")
);
const Profile = lazy(() => import("../pages/super-admin/Profile"));
const ChangePassword = lazy(() =>
  import("../pages/super-admin/ChangePassword")
);
const AdManagement = lazy(() =>
  import("../pages/super-admin/AdManagement")
);
const BreakingNewsManagement = lazy(() =>
  import("../pages/super-admin/BreakingNewsManagement")
);

// SUPER ADMIN ROUTES

function SuperAdminRouter() {
  return (
    <Routes>
      <Route element={<SuperAdminLayout />}>
        <Route index element={<Navigate to="dashboard" replace />} />

        {/* Dashboard */}
        <Route path="dashboard" element={<Dashboard />} />

        {/* Analytics - de-regionalised, no sidebar link */}
        <Route path="analytics" element={<Analytics />} />

        {/* News Management */}
        <Route path="news" element={<NewsManagement />} />

        <Route
          path="news/manage"
          element={<NewsManagement />}
        />

        <Route path="news/create" element={<NewsCreate />} />

        <Route path="news/edit/:id" element={<NewsEdit />} />

        <Route
          path="breaking-news"
          element={<BreakingNewsManagement />}
        />

        {/* Ad Management */}
        <Route
          path="ad-management"
          element={<AdManagement />}
        />

        {/* System */}
        <Route
          path="notifications"
          element={<Notifications />}
        />

        <Route path="profile" element={<Profile />} />

        <Route
          path="change-password"
          element={<ChangePassword />}
        />
      </Route>
    </Routes>
  );
}

export default SuperAdminRouter;
import axios from "axios";

import { getAuthToken } from "../utils/auth";

// SUPER ADMIN API SERVICE

export const API_BASE_URL =
  import.meta.env.VITE_API_URL;

const superAdminApi = axios.create({
  baseURL: API_BASE_URL,
});

// REQUEST INTERCEPTOR (JWT)

superAdminApi.interceptors.request.use((config) => {
  const token = getAuthToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export const errorMessage = (error, fallback) =>
  error?.response?.data?.message || fallback;

// PROFILE

export const fetchProfile = async () => {
  const response = await superAdminApi.get("/super-admin/profile");

  return response.data.data;
};

export const saveProfile = async (formData) => {
  const response = await superAdminApi.patch(
    "/super-admin/profile",
    formData
  );

  return response.data.data;
};

// DASHBOARD STATS

export const fetchDashboardStats = async () => {
  const response = await superAdminApi.get(
    "/super-admin/dashboard/stats"
  );

  return response.data.stats;
};

// NOTIFICATIONS

export const fetchNotifications = async () => {
  const response = await superAdminApi.get(
    "/super-admin-notifications"
  );

  return response.data.notifications || [];
};

export const fetchNotificationStats = async () => {
  const response = await superAdminApi.get(
    "/super-admin-notifications/stats"
  );

  return response.data.counts || {};
};

export const markNotificationAsRead = async (id) => {
  const response = await superAdminApi.patch(
    `/super-admin-notifications/${id}/read`
  );

  return response.data.notification;
};

export const markAllNotificationsAsRead = async () => {
  const response = await superAdminApi.patch(
    "/super-admin-notifications/read-all"
  );

  return response.data;
};

export const deleteNotification = async (id) => {
  const response = await superAdminApi.delete(
    `/super-admin-notifications/${id}`
  );

  return response.data;
};

export default superAdminApi;
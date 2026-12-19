// AUTH STORAGE HELPERS

export const AUTH_TOKEN_KEYS = ["token", "adminToken"];
export const AUTH_USER_KEYS = ["user", "adminUser"];

const STORAGES = () => [localStorage, sessionStorage];

// GET AUTH TOKEN

export const getAuthToken = () => {
  for (const storage of STORAGES()) {
    const value =
      storage.getItem("adminToken") || storage.getItem("token");

    if (value) return value;
  }

  return null;
};

// GET AUTH USER

export const getAuthUser = () => {
  for (const storage of STORAGES()) {
    const raw =
      storage.getItem("adminUser") || storage.getItem("user");

    if (raw) {
      try {
        const parsed = JSON.parse(raw);

        if (parsed && typeof parsed === "object") {
          return parsed;
        }
      } catch {
      }
    }
  }

  return null;
};

// NORMALIZE ROLE

export const normalizeRole = (role) =>
  String(role || "")
    .toLowerCase()
    .trim()
    .replace(/-/g, "_");

// IS SUPER ADMIN

export const isSuperAdmin = () =>
  normalizeRole(getAuthUser()?.role) === "super_admin";

// HAS SESSION

export const hasSession = () =>
  Boolean(getAuthToken()) && Boolean(getAuthUser());

// CLEAR AUTH DATA

export const clearAuthData = () => {
  STORAGES().forEach((storage) => {
    AUTH_TOKEN_KEYS.forEach((key) => storage.removeItem(key));
    AUTH_USER_KEYS.forEach((key) => storage.removeItem(key));
  });
};
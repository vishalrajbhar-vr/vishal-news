import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import {
  fetchProfile,
  errorMessage,
} from "../services/superAdminApi";
import {
  getAuthToken,
  getAuthUser,
  isSuperAdmin,
} from "../utils/auth";

// SUPER ADMIN AUTH CONTEXT

const SuperAdminAuthContext = createContext(null);

const STORAGES = () => [localStorage, sessionStorage];

// NORMALIZE PROFILE

const normalizeProfile = (profile) => ({
  id: profile?._id || profile?.id || "",
  name: profile?.name || "",
  email: profile?.email || "",
  phone: profile?.phone || "",
  image: profile?.image || "",
  role: profile?.role || "super_admin",
});

// PERSIST TO STORAGE

export const persistSuperAdmin = (profile) => {
  const normalized = normalizeProfile(profile);

  STORAGES().forEach((storage) => {
    storage.setItem("user", JSON.stringify(normalized));
    storage.setItem("adminUser", JSON.stringify(normalized));
  });

  return normalized;
};

export const SuperAdminAuthProvider = ({ children }) => {
  const [superAdmin, setSuperAdmin] = useState(() =>
    normalizeProfile(getAuthUser())
  );
  const [loading, setLoading] = useState(true);

  // HYDRATE FROM DATABASE

  const refreshProfile = useCallback(async () => {
    if (!getAuthToken() || !isSuperAdmin()) {
      setLoading(false);
      return null;
    }

    try {
      const data = await fetchProfile();
      const normalized = persistSuperAdmin(data);

      setSuperAdmin(normalized);

      return normalized;
    } catch (error) {
      if (error?.response?.status === 401 || error?.response?.status === 403) {
        setSuperAdmin(null);
      }

      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  // APPLY AN UPDATED PROFILE

  const applyProfile = useCallback((profile) => {
    const normalized = persistSuperAdmin(profile);

    setSuperAdmin(normalized);

    return normalized;
  }, []);

  // KEEP OTHER TABS IN SYNC

  useEffect(() => {
    const handleStorageChange = (event) => {
      if (event.key !== "user" && event.key !== "adminUser") return;

      setSuperAdmin(normalizeProfile(getAuthUser()));
    };

    window.addEventListener("storage", handleStorageChange);

    return () =>
      window.removeEventListener("storage", handleStorageChange);
  }, []);

  return (
    <SuperAdminAuthContext.Provider
      value={{
        superAdmin,
        setSuperAdmin,
        loading,
        refreshProfile,
        applyProfile,
        errorMessage,
      }}
    >
      {children}
    </SuperAdminAuthContext.Provider>
  );
};

export const useSuperAdminAuth = () => {
  const context = useContext(SuperAdminAuthContext);

  if (!context) {
    throw new Error(
      "useSuperAdminAuth must be used inside SuperAdminAuthProvider"
    );
  }

  return context;
};

export default SuperAdminAuthContext;
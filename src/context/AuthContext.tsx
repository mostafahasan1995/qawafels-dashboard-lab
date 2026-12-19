import React, { createContext, useState, useCallback, useEffect } from "react";
import { request } from "@/CubeFetcher";
import { clearStoredFcmToken } from "@/lib/firebase";

export interface User {
  id: string;
  phone: string;
  password: string;
  role: "employee" | "admin";
  permissions?: Permissions[];
}

interface Permissions {
  id: string;
  key: string;
  name: string;
}
interface AuthContextType {
  access_token?: string;
  user?: User;
  setUser: (...args: [user?: User, access_token?: string]) => void;
  logout: () => void;
  isLoading: boolean;
  isAuthenticated: boolean;
}

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined,
);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | undefined>();
  const [token, setToken] = useState<string | undefined>();
  const [loading, setLoading] = useState(true);

  const normalizeUser = useCallback((u?: User): User | undefined => {
    if (!u) return undefined;
    return {
      ...u,
      permissions: Array.isArray(u.permissions) ? u.permissions : [],
    };
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");
    localStorage.removeItem("permissions");
    localStorage.removeItem("user-profile");
    localStorage.removeItem("state");
    // Clear FCM token on logout
    clearStoredFcmToken();
    console.log("[Auth] Logged out, FCM token cleared");
    setUser(undefined);
    setToken(undefined);
  }, []);

  const handleSetUser = useCallback(
    (user?: User, access_token?: string) => {
      const normalizedUser = normalizeUser(user);
      if (access_token && normalizedUser) {
        localStorage.setItem("access_token", access_token);
        setToken(access_token);
      }
      if (normalizedUser) {
        localStorage.setItem("user", JSON.stringify(normalizedUser));
        localStorage.setItem(
          "permissions",
          JSON.stringify(normalizedUser.permissions ?? []),
        );
        setUser(normalizedUser);
      }
    },
    [normalizeUser],
  );

  useEffect(() => {
    const storedToken = localStorage.getItem("access_token");
    const storedUser = localStorage.getItem("user");
    const storedPermissions = localStorage.getItem("permissions");
    if (storedUser && storedToken) {
      try {
        const parsedUser = normalizeUser(JSON.parse(storedUser));
        if (parsedUser && storedPermissions) {
          try {
            const parsedPermissions = JSON.parse(storedPermissions);
            parsedUser.permissions = Array.isArray(parsedPermissions)
              ? parsedPermissions
              : [];
          } catch {
            parsedUser.permissions = Array.isArray(parsedUser.permissions)
              ? parsedUser.permissions
              : [];
          }
        }
        setUser(parsedUser);
        setToken(storedToken);
      } catch (error) {
        console.error("Failed to parse stored user:", error);
        setUser(undefined);
        setToken(undefined);
      }
    }

    setLoading(false);
  }, [normalizeUser]);

  useEffect(() => {
    let isActive = true;
    if (!token) return;

    request<User>("/admin/profile")
      .then((res) => {
        if (!isActive) return;
        if (res?.data) {
          const rawUser = res.data as User;
          const normalizedUser = normalizeUser(rawUser);

          const responseHasPermissionsArray = Array.isArray(
            (rawUser as any)?.permissions,
          );

          if (
            normalizedUser &&
            !responseHasPermissionsArray &&
            Array.isArray(user?.permissions)
          ) {
            normalizedUser.permissions = user.permissions;
          }

          setUser(normalizedUser);
          if (normalizedUser) {
            localStorage.setItem("user", JSON.stringify(normalizedUser));
            localStorage.setItem(
              "permissions",
              JSON.stringify(normalizedUser.permissions ?? []),
            );
          }
        }
      })
      .catch(() => {
        // request() already redirects on 401/403
      });

    return () => {
      isActive = false;
    };
  }, [token, normalizeUser, user?.permissions]);
  const isAuthenticated = !!user && !!token;

  return (
    <AuthContext.Provider
      value={{
        user,
        access_token: token,
        setUser: handleSetUser,
        logout,
        isLoading: loading,
        isAuthenticated,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

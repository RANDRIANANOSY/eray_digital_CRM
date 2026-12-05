import React, { createContext, useContext, useState, useCallback } from "react";
import { isAuthenticated, getRole, getName } from "./api/auth-storage";
import { users } from "./mock/data";

export type RoleKey = "admin" | "manager" | "commercial";

export interface AuthUser {
  name: string;
  email: string;
  role: RoleKey;
  team: string;
  initials: string;
  member: { id: string; name: string; role: string; email: string; phone: string; team: string; status: string; initials: string; lastActive: string };
}

interface AuthContextType {
  user: AuthUser | null;
  role: RoleKey;
  isRole: (...roles: RoleKey[]) => boolean;
  canEditActivity: (activityOrOwner: string | { owner?: string }) => boolean;
  refreshUser: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

function mapRole(role: string): RoleKey {
  if (role === "admin" || role === "Administrateur") return "admin";
  if (role === "manager" || role === "Manager") return "manager";
  return "commercial";
}

export function getStoredUser(): AuthUser | null {
  if (!isAuthenticated()) return null;
  const storedRole = getRole() || "commercial";
  const rawName = getName();
  const storedName = rawName && rawName !== "undefined" ? rawName : "Utilisateur";
  const role = mapRole(storedRole);
  const u = users.find((m) => m.fullName === storedName || m.email.toLowerCase() === storedName.toLowerCase());
  const name = u?.fullName || storedName;
  return {
    name,
    email: u?.email || "",
    role,
    team: u?.team || "Non assigné",
    initials: name.split(" ").map(s=>s[0]).slice(0,2).join("").toUpperCase(),
    member: {
      id: String(u?.id ?? "0"),
      name,
      role: role === "admin" ? "Administrateur" : role === "manager" ? "Manager" : "Commercial",
      email: u?.email || "",
      phone: u?.phone || "",
      team: u?.team || "Non assigné",
      status: "Actif",
      initials: name.split(" ").map(s=>s[0]).slice(0,2).join("").toUpperCase(),
      lastActive: "En ligne",
    },
  };
}

const EMPTY_AUTH: AuthContextType = {
  user: null,
  role: "commercial",
  isRole: () => false,
  canEditActivity: () => false,
  refreshUser: () => {},
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => getStoredUser());
  const refreshUser = useCallback(() => { setUser(getStoredUser()); }, []);
  if (!user) return <AuthContext.Provider value={{ ...EMPTY_AUTH, refreshUser }}>{children}</AuthContext.Provider>;
  const isRole = (...roles: RoleKey[]) => roles.includes(user.role);
  const canEditActivity = (activityOrOwner: string | { owner?: string }) => {
    const owner = typeof activityOrOwner === "string" ? activityOrOwner : activityOrOwner.owner || "";
    return user.role === "admin" || user.role === "manager" || owner === user.name;
  };
  return <AuthContext.Provider value={{ user, role: user.role, isRole, canEditActivity, refreshUser }}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
}

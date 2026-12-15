import { createContext } from "react";

export type UserRole = "USER" | "ADMIN";

export interface AppSession {
  userId: number;
  role: UserRole;
  isAdmin: boolean;
}

export const AppSessionContext =
  createContext<AppSession | null>(null);
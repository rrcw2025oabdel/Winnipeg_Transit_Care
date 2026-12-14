
import { createContext } from "react";

export interface AppSession {
  userId: number;
}

export const AppSessionContext =
  createContext<AppSession | null>(null);

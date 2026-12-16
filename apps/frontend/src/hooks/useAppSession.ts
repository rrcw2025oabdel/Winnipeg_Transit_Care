import { useContext } from "react";
import { AppSessionContext } from "../context/AppSessionContext";

// Session hook for protected components.
export function useAppSession() {
  const session = useContext(AppSessionContext);

  if (!session) {
    throw new Error("Authentication required.");
  }

  return session;
}

// Session hook for components accessible to guests.
export function useOptionalAppSession() {
  return useContext(AppSessionContext);
}
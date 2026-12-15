import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { useAuth } from "@clerk/react";

import {
  AppSessionContext,
  type UserRole,
} from "./AppSessionContext";

import {
  authenticatedFetch,
  setTokenProvider,
} from "../config/session";

interface ApplicationUser {
  id: number;
  clerkId: string;
  role: UserRole;
}

interface SessionState {
  clerkId: string;
  user: ApplicationUser | null;
  error: string;
}

interface AppSessionProviderProps {
  children: ReactNode;
}

export default function AppSessionProvider({
  children,
}: AppSessionProviderProps) {
  const {
    isLoaded,
    isSignedIn,
    userId: clerkId,
    getToken,
  } = useAuth();

  const [session, setSession] =
    useState<SessionState | null>(null);

  useEffect(() => {
    if (!isLoaded || !isSignedIn || !clerkId) {
      setTokenProvider(null);
      setSession(null);
      return;
    }

    let active = true;

    setSession(null);
    setTokenProvider(() => getToken());

    async function loadUser() {
      try {
        const response = await authenticatedFetch(
          `${import.meta.env.VITE_API_BASE_URL}/api/v1/users/me`
        );

        if (!response.ok) {
          throw new Error("Unable to load application user.");
        }

        const user: ApplicationUser =
          await response.json();

        if (active) {
          setSession({
            clerkId: clerkId!,
            user,
            error: "",
          });
        }
      } catch (error) {
        if (active) {
          setSession({
            clerkId: clerkId!,
            user: null,
            error:
              error instanceof Error
                ? error.message
                : "Unable to load application user.",
          });
        }
      }
    }

    void loadUser();

    return () => {
      active = false;
      setTokenProvider(null);
    };
  }, [isLoaded, isSignedIn, clerkId, getToken]);

  if (!isLoaded) {
    return <p>Loading authentication...</p>;
  }

  if (!isSignedIn || !clerkId) {
    return (
      <AppSessionContext.Provider value={null}>
        {children}
      </AppSessionContext.Provider>
    );
  }

  if (!session || session.clerkId !== clerkId) {
    return <p>Loading application user...</p>;
  }

  if (session.error || !session.user) {
    return (
      <p role="alert">
        {session.error || "Unable to load application user."}
      </p>
    );
  }

  return (
    <AppSessionContext.Provider
      key={clerkId}
      value={{
        userId: session.user.id,
        role: session.user.role,
        isAdmin: session.user.role === "ADMIN",
      }}
    >
      {children}
    </AppSessionContext.Provider>
  );
}
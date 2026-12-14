
import {
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { useAuth } from "@clerk/react";

import {
  authenticatedFetch,
  setTokenProvider,
} from "../config/session";

import { AppSessionContext } from "./AppSessionContext";

interface AppUser {
  id: number;
  clerkId: string;
}

interface SessionState {
  clerkId: string;
  user: AppUser | null;
  error: string;
}

export default function AppSessionProvider({
  children,
}: {
  children: ReactNode;
}) {
  const {
    isLoaded,
    isSignedIn,
    userId: clerkId,
    getToken,
  } = useAuth();

  const [session, setSession] =
    useState<SessionState | null>(null);

  useEffect(() => {
    let active = true;

    if (!isLoaded || !isSignedIn || !clerkId) {
      setTokenProvider(null);
      return;
    }

    setTokenProvider(() => getToken());

    async function loadUser() {
      try {
        const response = await authenticatedFetch(
          `${import.meta.env.VITE_API_BASE_URL}/api/v1/users/me`
        );

        if (!response.ok) {
          throw new Error(
            "Unable to load application user."
          );
        }

        const user: AppUser = await response.json();

        if (active && clerkId) {
          setSession({
            clerkId,
            user,
            error: "",
          });
        }
      } catch (cause) {
        if (active && clerkId) {
          setSession({
            clerkId,
            user: null,
            error:
              cause instanceof Error
                ? cause.message
                : "Unable to initialize session.",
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

  if (!isSignedIn) {
    return (
      <AppSessionContext.Provider value={null}>
        {children}
      </AppSessionContext.Provider>
    );
  }

  if (!session || session.clerkId !== clerkId) {
    return <p>Loading your account...</p>;
  }

  if (session.error || !session.user) {
    return (
      <p role="alert">
        {session.error || "Unable to load account."}
      </p>
    );
  }

  return (
    <AppSessionContext.Provider
      key={clerkId}
      value={{ userId: session.user.id }}
    >
      {children}
    </AppSessionContext.Provider>
  );
}

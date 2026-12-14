
import { useContext } from "react";

import { AppSessionContext } from "../context/AppSessionContext";

export function useAppSession() {
  const session = useContext(AppSessionContext);

  if (!session) {
    throw new Error(
      "An authenticated application session is required."
    );
  }

  return session;
}

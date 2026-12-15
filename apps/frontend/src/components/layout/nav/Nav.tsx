
import { NavLink } from "react-router-dom";
import { Show } from "@clerk/react";

import { useOptionalAppSession } from "../../../hooks/useAppSession";

import styles from "./Nav.module.css";

function Nav() {
  const session = useOptionalAppSession();

  const isAdmin = session?.isAdmin ?? false;

  return (
    <nav className={styles.nav}>
      <NavLink to="/routes">
        Bus Routes
      </NavLink>

      <Show when="signed-in">
        <NavLink to="/complaints/new">
          Create Complaint
        </NavLink>

        <NavLink to="/complaints">
          My Complaints
        </NavLink>

        {isAdmin && (
          <NavLink to="/admin">
            Admin Dashboard
          </NavLink>
        )}
      </Show>
    </nav>
  );
}

export default Nav;

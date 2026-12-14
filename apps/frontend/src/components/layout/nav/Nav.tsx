
import { NavLink } from "react-router-dom";
import { Show } from "@clerk/react";

import styles from "./Nav.module.css";

function Nav() {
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
      </Show>
    </nav>
  );
}

export default Nav;

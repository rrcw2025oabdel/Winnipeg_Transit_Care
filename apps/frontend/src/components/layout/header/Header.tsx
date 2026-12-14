
import {
  Show,
  SignInButton,
  SignUpButton,
  UserButton,
} from "@clerk/react";

import styles from "./Header.module.css";

function Header() {
  return (
    <header className={styles.header}>
      <h1>Winnipeg Transit Care</h1>

      <div className={styles.authActions}>
        <Show when="signed-out">
          <SignInButton mode="modal">
            <button className={styles.signInButton}>
              Sign In
            </button>
          </SignInButton>

          <SignUpButton mode="modal">
            <button className={styles.signUpButton}>
              Sign Up
            </button>
          </SignUpButton>
        </Show>

        <Show when="signed-in">
          <UserButton />
        </Show>
      </div>
    </header>
  );
}

export default Header;

import { Show, SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";
import Image from "next/image";
import Link from "next/link";
import NavLinks from "./NavLinks";
import styles from "./Navbar.module.css";

export default function Navbar() {
  return (
    <header className={styles.navbar}>
      <div className={styles.inner}>
        <Link href="/" className={styles.brand}>
          <Image
            src="/logo-v2.png"
            alt=""
            width={28}
            height={28}
            className={styles.logo}
            priority
          />
          <span className={styles.brandText}>Producer Island</span>
        </Link>

        <NavLinks />

        <div className={styles.auth}>
          <Show when="signed-out">
            <SignInButton>
              <button type="button" className={styles.signIn}>
                Sign in
              </button>
            </SignInButton>
            <SignUpButton>
              <button type="button" className={styles.signUp}>
                Sign up
              </button>
            </SignUpButton>
          </Show>
          <Show when="signed-in">
            <UserButton />
          </Show>
        </div>
      </div>
    </header>
  );
}

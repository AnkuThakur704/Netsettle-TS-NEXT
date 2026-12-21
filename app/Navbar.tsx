"use client";

import Link from "next/link";
import { useAuth } from "./AuthProvider";
import { apiRequest } from "./api";

export default function Navbar() {
  const { loggedIn, setLoggedIn } = useAuth();
  const logout = async () => {
    try {
      await apiRequest("/auth/logout", { method: "POST", credentials: "include" });
      setLoggedIn(false);
    } catch {
      setLoggedIn(false);
    }
  };
  return (
    <nav className="navbar">
      <Link href="/" className="brand">NetSettle</Link>
      <div className="navlinks">
        {loggedIn ? <>
          <Link href="/dashboard">Dashboard</Link>
          <Link href="/new-trip">New trip</Link>
          <Link href="/settleup">Settle up</Link>
          <button onClick={logout}>Logout</button>
        </> : <>
          <Link href="/login">Login</Link>
          <Link href="/signup">Sign up</Link>
        </>}
      </div>
    </nav>
  );
}

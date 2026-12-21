"use client";

import { createContext, useContext, useState } from "react";
import { GoogleOAuthProvider } from "@react-oauth/google";

type AuthContextType = {
  loggedIn: boolean;
  setLoggedIn: (value: boolean) => void;
  loggedUser: { name?: string; email?: string };
  setLoggedUser: (value: { name?: string; email?: string }) => void;
};

export const AuthContext = createContext<AuthContextType>({
  loggedIn: false,
  setLoggedIn: () => undefined,
  loggedUser: {},
  setLoggedUser: () => undefined
});

export const useAuth = () => useContext(AuthContext);

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const [loggedIn, setLoggedIn] = useState(false);
  const [loggedUser, setLoggedUser] = useState<{ name?: string; email?: string }>({});
  return <GoogleOAuthProvider clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || ""}><AuthContext.Provider value={{ loggedIn, setLoggedIn, loggedUser, setLoggedUser }}>{children}</AuthContext.Provider></GoogleOAuthProvider>;
}

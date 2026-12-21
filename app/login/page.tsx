"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "../api";
import { useAuth } from "../AuthProvider";
import { GoogleLogin } from "@react-oauth/google";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();
  const { setLoggedIn, setLoggedUser } = useAuth();
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const { data } = await apiRequest<{ name?: string; redirect?: string }>("/auth/login", { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
      setLoggedIn(true); setLoggedUser({ name: data.name, email }); router.push(data.redirect || "/dashboard");
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to log in.");
    }
  };
  const googleLogin = async (credentialResponse: { credential?: string }) => {
    setError("");
    try {
      const { data } = await apiRequest<{ name?: string; redirect?: string }>("/auth/googlelogin", { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ credential: credentialResponse.credential }) });
      setLoggedIn(true); setLoggedUser({ name: data.name }); router.push(data.redirect || "/dashboard");
    } catch (error) {
      setError(error instanceof Error ? error.message : "Google login failed.");
    }
  };
  return <div className="form"><form onSubmit={submit}><h1>Login</h1><input placeholder="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} required /><input placeholder="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} required /><button>Login</button>{error && <p className="error">{error}</p>}</form><GoogleLogin onSuccess={googleLogin} /></div>;
}

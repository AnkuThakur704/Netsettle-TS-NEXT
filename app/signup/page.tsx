"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "../api";

export default function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [upi, setUpi] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const { data } = await apiRequest<{ success?: boolean; exits?: boolean; redirect?: string }>("/auth/signup", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, email, upi, password }) });
      if (data.success) router.push(data.exits ? "/login" : data.redirect || "/login");
      else setError("Unable to create account.");
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to create account.");
    }
  };
  return <form className="form" onSubmit={submit}><h1>Sign up</h1><input placeholder="Name" value={name} onChange={e => setName(e.target.value)} required /><input placeholder="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} required /><input placeholder="UPI" value={upi} onChange={e => setUpi(e.target.value)} /><input placeholder="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} required /><button>Sign up</button>{error && <p className="error">{error}</p>}</form>;
}

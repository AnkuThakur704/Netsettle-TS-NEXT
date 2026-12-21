"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { apiRequest } from "../api";
import { Suspense } from "react";

function SetPassForm() {
  const params = useSearchParams();
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const router = useRouter();
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { data } = await apiRequest<{ success?: boolean; redirect?: string }>("/auth/updatepass", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: params.get("email"), token: params.get("token"), newpass: password }) });
      if (data.success) router.push(data.redirect || "/login");
      else setMessage("Reset link is invalid or expired.");
    } catch (requestError) {
      setMessage(requestError instanceof Error ? requestError.message : "Reset link is invalid or expired.");
    }
  };
  return <form className="form" onSubmit={submit}><h1>Set new password</h1><input type="password" placeholder="New password" value={password} onChange={e => setPassword(e.target.value)} required /><button>Update password</button>{message && <p>{message}</p>}</form>;
}

export default function SetPass() {
  return <Suspense fallback={<p>Loading...</p>}><SetPassForm /></Suspense>;
}

"use client";

import { useState } from "react";
import { apiRequest } from "../api";

export default function ResetPass() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      await apiRequest("/auth/sendtoken", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
      setSent(true);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to send reset link.");
    }
  };
  return <form className="form" onSubmit={send}><h1>Reset password</h1><input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required /><button>Send reset link</button>{sent && <p>If the account exists, a reset link was sent.</p>}{error && <p className="error">{error}</p>}</form>;
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "../api";

export default function NewTrip() {
  const [tripName, setTripName] = useState("");
  const [tripCode, setTripCode] = useState("");
  const [message, setMessage] = useState("");
  const router = useRouter();
  const createTrip = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    try {
      const { data } = await apiRequest<{ success?: boolean; redirect?: string }>("/routes/addtrip", { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ tripName }) });
      if (data.success) router.push(data.redirect || "/dashboard");
      else setMessage("Could not create trip.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not create trip.");
    }
  };
  const joinTrip = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    try {
      const { data } = await apiRequest<{ success?: boolean; alreadyJoined?: boolean; redirect?: string }>("/routes/jointrip", { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ tripCode }) });
      if (data.success) {
        if (data.alreadyJoined) setMessage("You are already in this trip.");
        else router.push(data.redirect || "/dashboard");
      } else setMessage("Invalid trip code.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Invalid trip code.");
    }
  };
  return <div className="form wide"><h1>Go!</h1><form onSubmit={createTrip}><input placeholder="Give it a name" value={tripName} onChange={e => setTripName(e.target.value)} required /><button>Create trip</button></form><p>OR</p><form onSubmit={joinTrip}><input placeholder="Enter the trip code" value={tripCode} onChange={e => setTripCode(e.target.value)} required /><button>Join trip</button></form>{message && <p>{message}</p>}</div>;
}

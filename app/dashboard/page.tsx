"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest } from "../api";

type Trip = { tripName: string; tripCode: string; freezed: boolean; members: unknown[] };

export default function Dashboard() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [totals, setTotals] = useState<{ tripCode: string; total: number }[]>([]);
  const [balances, setBalances] = useState<{ tripCode: string; amt: number }[]>([]);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<{ nm?: string; trips?: Trip[]; totals?: { tripCode: string; total: number }[]; bal?: { tripCode: string; amt: number }[] }>("/routes/dashboard", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: "{}"
    }).then(({ data }) => {
      setName(data.nm || "");
      setTrips(Array.isArray(data.trips) ? data.trips : []);
      setTotals(Array.isArray(data.totals) ? data.totals : []);
      setBalances(Array.isArray(data.bal) ? data.bal : []);
    }).catch(requestError => setError(requestError instanceof Error ? requestError.message : "Unable to load dashboard."))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="dashboard"><p>Loading dashboard…</p></div>;
  if (error) return <div className="dashboard"><h1>Dashboard</h1><p className="error">{error}</p><Link href="/login">Go to login</Link></div>;

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div><p className="eyebrow">Overview</p><h1>Welcome, {name || "traveler"}</h1><p>Your trips and balances, in one place.</p></div>
        <Link href="/new-trip" className="button">Plan a trip</Link>
      </header>
      {trips.length ? (
        <div className="trip-grid">
          {trips.map(trip => {
            const spent = totals.find(total => total.tripCode === trip.tripCode)?.total || 0;
            const balance = balances.find(item => item.tripCode === trip.tripCode)?.amt || 0;
            return (
              <article className="trip-card" key={trip.tripCode}>
                <div className="trip-card-title"><h2>{trip.tripName || "Unnamed trip"}</h2>{trip.freezed && <span className="status-pill settled">Settled</span>}</div>
                <p className="trip-card-meta">{trip.tripCode || "-"} · {Math.max(0, trip.members.length - 1)} companions</p>
                <div className="trip-card-stats"><div><span>Total spent</span><strong>₹{Math.round(spent)}</strong></div><div><span>Balance</span><strong className={balance >= 0 ? "positive" : "negative"}>₹{Math.round(balance)}</strong></div></div>
                <Link href={`/edittrip/${trip.tripCode}`}>{trip.freezed ? "View trip history →" : "Open trip →"}</Link>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="empty-dashboard"><h2>No trips yet</h2><p>Start a trip and share the code with your friends.</p><Link href="/new-trip" className="button">Create a trip</Link></div>
      )}
    </div>
  );
}

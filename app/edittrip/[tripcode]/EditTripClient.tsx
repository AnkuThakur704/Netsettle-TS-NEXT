"use client";

import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../../api";
import { recognize } from "tesseract.js";

type TripMember = { uid: string; name: string };
type TripTransaction = { paidby: string; amount: number; paidfor: string };
type TripBalance = { uid: string; bal: number };
type TripSettlement = { p: string; r: string; amt: number };
type TripData = {
  tripname: string;
  tripcode: string;
  members: TripMember[];
  expenses?: { transactions?: TripTransaction[] };
  balances: TripBalance[];
  freezed: boolean;
  s: TripSettlement[];
};

export default function EditTripClient({ tripcode }: { tripcode: string }) {
  const [data, setData] = useState<TripData | null>(null);
  const [paidFor, setPaidFor] = useState("");
  const [amount, setAmount] = useState("");
  const [paidBy, setPaidBy] = useState("");
  const [ocrText, setOcrText] = useState("");
  const [explanation, setExplanation] = useState<unknown>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const { data: result } = await apiRequest<TripData>(`/routes/edittrip/${tripcode}`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: "{}"
      });
      setData(result);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to load trip.");
    }
  }, [tripcode]);

  useEffect(() => {
    apiRequest<TripData>(`/routes/edittrip/${tripcode}`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: "{}"
    }).then(({ data: result }) => setData(result))
      .catch(requestError => setError(requestError instanceof Error ? requestError.message : "Unable to load trip."));
  }, [tripcode]);

  const addExpense = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    try {
      await apiRequest("/routes/addexpense", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tripCode: tripcode, paidby: paidBy, amount, paidfor: paidFor })
      });
      setPaidFor("");
      setAmount("");
      setPaidBy("");
      await load();
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to add expense.");
    }
  };

  const settle = async () => {
    if (!data) return;
    setError("");
    try {
      await apiRequest("/routes/settletrip", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tripCode: tripcode, balances: data.balances, members: data.members })
      });
      await load();
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to settle trip.");
    }
  };

  const extractText = async (file?: File) => {
    if (!file) return;
    setError("");
    try {
      const result = await recognize(file, "eng");
      setOcrText(result.data.text || "No text could be extracted.");
    } catch {
      setError("Unable to extract text from this image.");
    }
  };

  const explain = async (index: number) => {
    setError("");
    try {
      const { data: result } = await apiRequest<{ explaination?: unknown }>("/airoutes/explaination", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tripcode, stlmntIdx: index })
      });
      setExplanation(result.explaination ?? null);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to generate explanation.");
    }
  };

  if (!data) {
    return <div className="page-shell trip-page"><p className={error ? "error" : ""}>{error || "Loading trip…"}</p></div>;
  }

  const transactions = data.expenses?.transactions || [];
  const members = data.members || [];
  const balances = data.balances || [];
  const settlements = data.s || [];
  const total = transactions.reduce((sum, transaction) => sum + Number(transaction.amount || 0), 0);

  return (
    <div className="page-shell trip-page">
      <header className="trip-header">
        <div>
          <p className="eyebrow">Trip workspace</p>
          <h1>{data.tripname || "Unnamed trip"}</h1>
          <p className="trip-code">Code <strong>{data.tripcode || "-"}</strong></p>
        </div>
        {data.freezed ? <span className="status-pill settled">Settled</span> : <button className="button secondary" onClick={settle}>Settle trip</button>}
      </header>

      {error && <p className="inline-error">{error}</p>}
      {data.freezed && <div className="settled-notice"><strong>This trip is settled.</strong><span>Expense entry is locked to preserve the final balances.</span></div>}

      <section className="trip-summary">
        <div><span>Total spent</span><strong>₹{Math.round(total)}</strong></div>
        <div><span>Members</span><strong>{members.length}</strong></div>
        <div><span>Expenses</span><strong>{transactions.length}</strong></div>
      </section>

      <div className="trip-layout">
        <section className="panel">
          <div className="panel-heading"><div><p className="eyebrow">Activity</p><h2>Expenses</h2></div></div>
          {transactions.length ? (
            <div className="expense-list">
              {transactions.map((transaction, index) => (
                <div className="expense-row" key={`${transaction.paidfor}-${index}`}>
                  <div className="expense-icon">{transaction.paidfor?.[0]?.toUpperCase() || "E"}</div>
                  <div><strong>{transaction.paidfor || "Expense"}</strong><span>Paid by {transaction.paidby || "Unknown"}</span></div>
                  <strong>₹{Number(transaction.amount || 0).toFixed(2)}</strong>
                </div>
              ))}
            </div>
          ) : <p className="empty-state">No expenses have been added yet.</p>}

          {!data.freezed && (
            <form className="expense-form" onSubmit={addExpense}>
              <h3>Add an expense</h3>
              <label>Paid by<select value={paidBy} onChange={event => setPaidBy(event.target.value)} required><option value="">Select member</option>{members.map(member => <option key={member.uid} value={member.name}>{member.name || member.uid}</option>)}</select></label>
              <label>Description<input value={paidFor} onChange={event => setPaidFor(event.target.value)} required /></label>
              <label>Amount<input type="number" min="0.01" step="0.01" value={amount} onChange={event => setAmount(event.target.value)} required /></label>
              <button className="button" type="submit">Add expense</button>
            </form>
          )}
        </section>

        <aside className="trip-sidebar">
          <section className="panel">
            <div className="panel-heading"><div><p className="eyebrow">People</p><h2>Members</h2></div></div>
            {members.length ? <div className="member-list">{members.map(member => <div key={member.uid}><span className="avatar">{(member.name || member.uid).slice(0, 1).toUpperCase()}</span><div><strong>{member.name || "Unknown"}</strong><span>{member.uid}</span></div></div>)}</div> : <p className="empty-state">No members.</p>}
          </section>

          <section className="panel">
            <div className="panel-heading"><div><p className="eyebrow">At a glance</p><h2>Balances</h2></div></div>
            {balances.length ? <div className="balance-list">{balances.map(balance => <div key={balance.uid}><span>{balance.uid}</span><strong className={balance.bal >= 0 ? "positive" : "negative"}>{balance.bal >= 0 ? "+" : ""}₹{balance.bal.toFixed(2)}</strong></div>)}</div> : <p className="empty-state">No balances available.</p>}
          </section>
        </aside>
      </div>

      <section className="panel settlements-panel">
        <div className="panel-heading"><div><p className="eyebrow">Payments</p><h2>Settlements</h2></div></div>
        {settlements.length ? (
          <div className="settlement-list">
            {settlements.map((settlement, index) => (
              <div className="settlement-row" key={`${settlement.p}-${settlement.r}-${index}`}>
                <div><strong>{settlement.p}</strong><span>pays</span><strong>{settlement.r}</strong></div>
                <strong>₹{Number(settlement.amt || 0).toFixed(2)}</strong>
                <button className="text-button" onClick={() => explain(index)}>Why?</button>
              </div>
            ))}
          </div>
        ) : <p className="empty-state">No settlements yet.</p>}
        {explanation !== null && <pre className="explanation">{JSON.stringify(explanation, null, 2)}</pre>}
      </section>

      <section className="panel receipt-panel">
        <div className="panel-heading"><div><p className="eyebrow">Receipt tools</p><h2>Extract text</h2></div></div>
        <input type="file" accept="image/*" onChange={event => extractText(event.target.files?.[0])} />
        <p className="ocr-output">{ocrText || "Choose an image to extract text."}</p>
      </section>
    </div>
  );
}

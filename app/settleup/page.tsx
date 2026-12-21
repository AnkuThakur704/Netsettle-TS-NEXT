"use client";

import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../api";
import { QRCodeSVG } from "qrcode.react";

type OutgoingSettlement = { rname: string; tripName: string; tripCode: string; amt: number; upi?: string };
type IncomingSettlement = { pname: string; tripName: string; tripCode: string; amt: number; pemail: string };

export default function SettleUp() {
  const [outgoing, setOutgoing] = useState<OutgoingSettlement[]>([]);
  const [incoming, setIncoming] = useState<IncomingSettlement[]>([]);
  const [total, setTotal] = useState(0);
  const [rtotal, setRtotal] = useState(0);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    const [{ data: outgoingResponse }, { data: incomingResponse }] = await Promise.all([
      apiRequest<{ s?: OutgoingSettlement[]; total?: number }>("/routes/settleup", { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: "{}" }),
      apiRequest<{ rs?: IncomingSettlement[]; rtotal?: number }>("/routes/recieve", { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: "{}" })
    ]);
    setOutgoing(Array.isArray(outgoingResponse.s) ? outgoingResponse.s : []);
    setTotal(Number(outgoingResponse.total) || 0);
    setIncoming(Array.isArray(incomingResponse.rs) ? incomingResponse.rs : []);
    setRtotal(Number(incomingResponse.rtotal) || 0);
  }, []);
  useEffect(() => {
    Promise.all([
      apiRequest<{ s?: OutgoingSettlement[]; total?: number }>("/routes/settleup", { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: "{}" }),
      apiRequest<{ rs?: IncomingSettlement[]; rtotal?: number }>("/routes/recieve", { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: "{}" })
    ]).then(([{ data: outgoingResponse }, { data: incomingResponse }]) => {
      setOutgoing(Array.isArray(outgoingResponse.s) ? outgoingResponse.s : []);
      setTotal(Number(outgoingResponse.total) || 0);
      setIncoming(Array.isArray(incomingResponse.rs) ? incomingResponse.rs : []);
      setRtotal(Number(incomingResponse.rtotal) || 0);
    }).catch(requestError => setError(requestError instanceof Error ? requestError.message : "Unable to load settlements."));
  }, []);
  const received = async (item: IncomingSettlement) => {
    setError("");
    try {
      await apiRequest("/routes/recieved", { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ tripCode: item.tripCode, payer: item.pemail }) });
      await load();
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to confirm payment.");
    }
  };
  return <div className="settlements"><h1>Pending Settlements</h1>{error && <p className="error">{error}</p>}<p>You need to pay a total of ₹{total.toFixed(2)} across {outgoing.length} settlements</p>{outgoing.length ? <ul>{outgoing.map((item, i) => <li key={`${item.tripCode}-${i}`}><span>{item.rname || "Unknown member"} - {item.tripName || "Unknown trip"} - ₹{Number(item.amt || 0).toFixed(2)}<br/>UPI: {item.upi || "-"}</span>{item.upi && <QRCodeSVG value={`upi://pay?pa=${encodeURIComponent(item.upi)}&am=${item.amt}&tn=${encodeURIComponent(item.tripName || "NetSettle")}`} size={72} />}</li>)}</ul> : <p>All cleared. No pending settlements.</p>}<h1>Pending Payments to You</h1><p>You will receive ₹{rtotal.toFixed(2)} across {incoming.length} payments</p>{incoming.length ? <ul>{incoming.map((item, i) => <li key={`${item.tripCode}-${i}`}>{item.pname || "Unknown member"} - {item.tripName || "Unknown trip"} - ₹{Number(item.amt || 0).toFixed(2)} <button onClick={() => received(item)}>Received</button></li>)}</ul> : <p>All cleared. No pending payments to you.</p>}</div>;
}

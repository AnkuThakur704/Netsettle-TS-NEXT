import express from "express";
import { GoogleGenAI } from "@google/genai";
import { requireAuth } from "./auth.js";
import { Settlement, Expense, Trip } from "./db/models.js";

export const aiRouter = express.Router();

aiRouter.post("/explaination", requireAuth, async (req, res) => {
  const settlement = await Settlement.findOne({ tripCode: req.body.tripcode }).lean();
  const expense = await Expense.findOne({ tripCode: req.body.tripcode }).lean();
  const trip = await Trip.findOne({ tripCode: req.body.tripcode }).lean();
  const selected = settlement?.s?.[Number(req.body.stlmntIdx)];
  if (!selected || !expense || !trip) return res.status(404).json({ message: "Settlement data not found" });
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: JSON.stringify({ members: trip.members, transactions: expense.transactions, settlement: selected }),
    config: { systemInstruction: "Explain how the supplied trip expenses led to the supplied settlement. Return concise JSON with title, summary, transactionBreakdown, settlementExplanation, and dataIssues.", responseMimeType: "application/json" }
  });
  if (!response.text) return res.status(502).json({ success: false, message: "AI returned an empty response." });
  try {
    res.status(200).json({ explaination: JSON.parse(response.text) });
  } catch {
    res.status(502).json({ success: false, message: "AI returned invalid JSON." });
  }
});

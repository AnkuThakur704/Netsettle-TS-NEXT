import express from "express";
import crypto from "crypto";
import { requireAuth } from "./auth.js";
import { User, Trip, Expense, NetBalance, Settlement } from "./db/models.js";
import { calculateSettlements } from "./settletrip/settletrip.js";

export const apiRouter = express.Router();

apiRouter.post("/userdata", requireAuth, async (req, res) => {
  const user = await User.findOne({ email: req.authEmail });
  if (!user) return res.status(401).json({ success: false, redirect: "/login" });
  res.status(200).json({ success: true, name: user.name, email: user.email, redirect: "/dashboard" });
});

apiRouter.post("/dashboard", requireAuth, async (req, res) => {
  const user = await User.findOne({ email: req.authEmail }).lean();
  if (!user) return res.status(404).json({ success: false, redirect: "/login" });
  const trips = [];
  const totals = [];
  for (const tripRef of user.trips || []) {
    const trip = await Trip.findOne({ tripCode: tripRef.trcode }).lean();
    if (trip) trips.push(trip);
    const expenses = await Expense.findOne({ tripCode: tripRef.trcode }).lean();
    totals.push({ tripCode: tripRef.trcode, total: (expenses?.transactions || []).reduce((sum: number, t: any) => sum + Number(t.amount), 0) });
  }
  const balance = await NetBalance.findOne({ uid: req.authEmail }).lean();
  res.status(200).json({ success: true, nm: user.name, trips, totals, bal: balance?.balances || [], email: user.email });
});

apiRouter.post("/addtrip", requireAuth, async (req, res) => {
  const user = await User.findOne({ email: req.authEmail });
  if (!user) return res.status(401).json({ success: false, redirect: "/login" });
  if (typeof req.body.tripName !== "string" || !req.body.tripName.trim()) {
    return res.status(400).json({ success: false, message: "Trip name is required." });
  }
  const tripCode = crypto.randomBytes(4).toString("hex");
  await Trip.create({ tripName: req.body.tripName.trim(), tripCode, freezed: false, members: [{ uid: user.email, name: user.name }] });
  await Expense.create({ tripCode, transactions: [] });
  await User.updateOne({ email: user.email }, { $push: { trips: { trcode: tripCode, freezed: false } } });
  await NetBalance.updateOne({ uid: user.email }, { $push: { balances: { tripCode, amt: 0 } } });
  res.status(200).json({ success: true, name: user.name, email: user.email, redirect: "/dashboard" });
});

apiRouter.post("/jointrip", requireAuth, async (req, res) => {
  const user = await User.findOne({ email: req.authEmail });
  if (typeof req.body.tripCode !== "string" || !req.body.tripCode.trim()) {
    return res.status(400).json({ success: false, message: "Trip code is required." });
  }
  const trip = await Trip.findOne({ tripCode: req.body.tripCode });
  if (!user || !trip) return res.json({ success: false });
  if (trip.members?.some((m: any) => m.uid === user.email)) return res.json({ success: true, alreadyJoined: true });
  await Trip.updateOne({ tripCode: trip.tripCode }, { $push: { members: { uid: user.email, name: user.name } } });
  await User.updateOne({ email: user.email }, { $push: { trips: { trcode: trip.tripCode, freezed: false } } });
  await NetBalance.updateOne({ uid: user.email }, { $push: { balances: { tripCode: trip.tripCode, amt: 0 } } });
  res.json({ success: true, redirect: "/dashboard", alreadyJoined: false });
});

apiRouter.post("/edittrip/:tripcode", requireAuth, async (req, res) => {
  const trip = await Trip.findOne({ tripCode: req.params.tripcode }).lean();
  if (!trip) return res.status(404).json({ message: "Invalid trip code" });
  const expenses = await Expense.findOne({ tripCode: req.params.tripcode }).lean();
  const settlement = await Settlement.findOne({ tripCode: req.params.tripcode }).lean();
  const balances = [];
  for (const member of trip.members || []) {
    const balance = await NetBalance.findOne({ uid: member.uid, "balances.tripCode": trip.tripCode }).lean();
    const found = balance?.balances?.find((b: any) => b.tripCode === trip.tripCode);
    balances.push({ uid: member.uid, bal: found?.amt || 0 });
  }
  const stlmnts = [];
  for (const item of settlement?.s || []) {
    const payer = await User.findOne({ email: item.p }, { name: 1 }).lean();
    const receiver = await User.findOne({ email: item.r }, { name: 1 }).lean();
    stlmnts.push({ p: payer?.name, r: receiver?.name, amt: item.amt });
  }
  res.json({ logcheck: true, tripname: trip.tripName, tripcode: trip.tripCode, members: trip.members, expenses, balances, freezed: trip.freezed, s: stlmnts });
});

apiRouter.post("/addexpense", requireAuth, async (req, res) => {
  const trip = await Trip.findOne({ tripCode: req.body.tripCode });
  if (!trip) return res.status(404).json({ success: false, message: "Trip not found." });
  if (trip.freezed) return res.status(409).json({ success: false, message: "This trip has been settled. Expenses can no longer be added." });
  if (!trip.members?.some((m: any) => m.uid === req.authEmail)) return res.status(403).json({ success: false, message: "You are not a member of this trip." });
  const amount = Number(req.body.amount);
  if (!Number.isFinite(amount) || amount <= 0) return res.status(400).json({ success: false, message: "Amount must be greater than zero." });
  if (typeof req.body.paidfor !== "string" || !req.body.paidfor.trim()) return res.status(400).json({ success: false, message: "Expense description is required." });
  await Expense.updateOne({ tripCode: req.body.tripCode }, { $push: { transactions: { paidby: req.body.paidby, payerid: req.authEmail, amount, paidfor: req.body.paidfor } } });
  const n = trip.members.length;
  await NetBalance.updateOne({ uid: req.authEmail, "balances.tripCode": req.body.tripCode }, { $inc: { "balances.$.amt": amount / n * (n - 1) } });
  for (const member of trip.members) {
    if (member.uid !== req.authEmail) await NetBalance.updateOne({ uid: member.uid, "balances.tripCode": req.body.tripCode }, { $inc: { "balances.$.amt": -amount / n } });
  }
  res.json({ success: true });
});

apiRouter.post("/settletrip", requireAuth, async (req, res) => {
  const trip = await Trip.findOne({ tripCode: req.body.tripCode });
  if (!trip?.members?.some((m: any) => m.uid === req.authEmail)) return res.status(403).json({ success: false });
  if (trip.freezed) return res.status(409).json({ success: false, message: "This trip is already settled." });
  if (!Array.isArray(req.body.balances)) return res.status(400).json({ success: false, message: "Balances are required." });
  const balances = req.body.balances
    .filter((balance: any) => balance && typeof balance.uid === "string" && Number.isFinite(Number(balance.bal)))
    .map((balance: any) => ({ uid: balance.uid, bal: Number(balance.bal) }));
  const settlements = calculateSettlements(balances);
  await Settlement.create({ tripCode: req.body.tripCode, s: settlements });
  await Trip.updateOne({ tripCode: req.body.tripCode }, { $set: { freezed: true } });
  for (const member of trip.members || []) {
    await User.updateOne({ email: member.uid, "trips.trcode": req.body.tripCode }, { $set: { "trips.$.freezed": true } });
  }
  res.json({ success: true, stlmnt: settlements });
});

apiRouter.delete("/deltrip", requireAuth, async (req, res) => {
  await User.updateOne({ email: req.authEmail }, { $pull: { trips: { trcode: req.body.tripCode } } });
  res.status(200).json({ success: true });
});

apiRouter.post("/settleup", requireAuth, async (req, res) => {
  const records = await Settlement.find({ "s.p": req.authEmail }).lean();
  const settlements = [];
  let total = 0;
  for (const record of records) for (const item of record.s || []) if (item.p === req.authEmail && !item.paid) {
    total += item.amt;
    const receiver = await User.findOne({ email: item.r }, { name: 1, upi: 1 }).lean();
    const trip = await Trip.findOne({ tripCode: record.tripCode }, { tripName: 1 }).lean();
    settlements.push({ tripCode: record.tripCode, remail: item.r, amt: item.amt, rname: receiver?.name, upi: receiver?.upi, tripName: trip?.tripName });
  }
  res.status(200).json({ success: true, s: settlements, total });
});

apiRouter.post("/recieve", requireAuth, async (req, res) => {
  const records = await Settlement.find({ "s.r": req.authEmail }).lean();
  const received = [];
  let rtotal = 0;
  for (const record of records) for (const item of record.s || []) if (item.r === req.authEmail && !item.paid) {
    rtotal += item.amt;
    const payer = await User.findOne({ email: item.p }, { name: 1, upi: 1 }).lean();
    const trip = await Trip.findOne({ tripCode: record.tripCode }, { tripName: 1 }).lean();
    received.push({ tripCode: record.tripCode, pemail: item.p, amt: item.amt, pname: payer?.name, upi: payer?.upi, tripName: trip?.tripName, remail: req.authEmail });
  }
  res.status(200).json({ success: true, rs: received, rtotal });
});

apiRouter.post("/recieved", requireAuth, async (req, res) => {
  await Settlement.updateOne({ tripCode: req.body.tripCode, "s.r": req.authEmail, "s.p": req.body.payer, "s.paid": false }, { $set: { "s.$.paid": true } });
  res.status(200).json({ success: true });
});

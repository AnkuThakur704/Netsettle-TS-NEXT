import express, { Request, Response, NextFunction } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { OAuth2Client } from "google-auth-library";
import crypto from "crypto";
import nodemailer from "nodemailer";
import { User, NetBalance, PasswordToken } from "./db/models.js";

declare global {
  namespace Express {
    interface Request {
      authEmail?: string;
    }
  }
}

export const authRouter = express.Router();

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.cookies?.logintoken;
  if (!token) return res.status(401).json({ success: false, redirect: "/login" });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as { data: string };
    req.authEmail = decoded.data;
    next();
  } catch {
    res.status(401).json({ success: false, redirect: "/login" });
  }
}

function setLoginCookie(res: Response, email: string) {
  const token = jwt.sign({ data: email }, process.env.JWT_SECRET as string, { expiresIn: "24h" });
  res.cookie("logintoken", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    maxAge: 24 * 60 * 60 * 1000,
    path: "/"
  });
  return true;
}

authRouter.post("/signup", async (req, res) => {
  if (!req.body.name || !req.body.email || !req.body.password) {
    return res.status(400).json({ success: false, message: "Name, email, and password are required." });
  }
  const exists = await User.exists({ email: req.body.email });
  if (exists) return res.json({ success: true, exits: true });
  const password = await bcrypt.hash(req.body.password, 10);
  await User.create({ name: req.body.name, email: req.body.email, upi: req.body.upi, password, trips: [] });
  await NetBalance.create({ uid: req.body.email, balances: [] });
  res.status(200).json({ success: true, redirect: "/login" });
});

authRouter.post("/login", async (req, res) => {
  if (!req.body.email || !req.body.password) {
    return res.status(400).json({ success: false, message: "Email and password are required." });
  }
  const user = await User.findOne({ email: req.body.email });
  if (!user || !user.password || !(await bcrypt.compare(req.body.password, user.password))) {
    return res.status(401).json({ success: false, wrong: true });
  }
  setLoginCookie(res, user.email);
  res.status(200).json({ success: true, redirect: "/dashboard", name: user.name });
});

authRouter.post("/googlelogin", async (req, res) => {
  if (!req.body.credential) return res.status(400).json({ success: false, message: "Google credential is required." });
  const client = new OAuth2Client();
  const ticket = await client.verifyIdToken({ idToken: req.body.credential, audience: process.env.CLIENT_ID });
  const payload = ticket.getPayload();
  if (!payload?.email) return res.status(401).json({ success: false });
  let user = await User.findOne({ email: payload.email });
  if (!user) {
    user = await User.create({ name: payload.name, email: payload.email, upi: null, password: null, googlesub: payload.sub, trips: [] });
    await NetBalance.create({ uid: payload.email, balances: [] });
  }
  setLoginCookie(res, payload.email);
  res.status(200).json({ success: true, exists: Boolean(user), redirect: "/dashboard", name: payload.name });
});

authRouter.post("/logout", (_req, res) => {
  res.clearCookie("logintoken", { path: "/", httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: process.env.NODE_ENV === "production" ? "none" : "lax" });
  res.status(200).json({ success: true });
});

authRouter.post("/sendtoken", async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user) return res.json({ success: true });
  const token = crypto.randomBytes(32).toString("hex");
  const hash = await bcrypt.hash(token, 10);
  await PasswordToken.create({ email: req.body.email, hashtoken: hash, expiresAt: Date.now() + 60 * 60 * 1000 });
  if (process.env.EMAIL && process.env.GOOGLE_APP_PASSWORD) {
    const transporter = nodemailer.createTransport({ service: "gmail", auth: { user: process.env.EMAIL, pass: process.env.GOOGLE_APP_PASSWORD } });
    await transporter.sendMail({ from: process.env.EMAIL, to: req.body.email, subject: "Reset Password", text: `Reset your password: ${process.env.FRONTEND_URL || "http://localhost:3000"}/setpass?email=${encodeURIComponent(req.body.email)}&token=${token}` });
  }
  res.json({ success: true });
});

authRouter.post("/verifypasstoken", async (req, res) => {
  const record = await PasswordToken.findOne({ email: req.body.email }).sort({ _id: -1 });
  const valid = Boolean(record && record.expiresAt > Date.now() && await bcrypt.compare(req.body.token, record.hashtoken));
  res.json({ success: valid, valid });
});

authRouter.post("/updatepass", async (req, res) => {
  const record = await PasswordToken.findOne({ email: req.body.email }).sort({ _id: -1 });
  if (!record || record.expiresAt < Date.now() || !(await bcrypt.compare(req.body.token, record.hashtoken))) return res.status(422).json({ success: false });
  await User.updateOne({ email: req.body.email }, { $set: { password: await bcrypt.hash(req.body.newpass, 10) } });
  await PasswordToken.deleteMany({ email: req.body.email });
  res.json({ success: true, redirect: "/login" });
});

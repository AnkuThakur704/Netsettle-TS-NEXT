import dns from "dns";
dns.setServers(["8.8.8.8", "1.1.1.1"]);
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import { authRouter } from "./auth.js";
import { apiRouter } from "./routes.js";
import { aiRouter } from "./ai.js";
import { connectDatabase } from "./db/models.js";

dotenv.config({ path: "./.env" });

const app = express();
app.use(cors({ origin: ["http://localhost:3000", "http://localhost:5173"], credentials: true }));
app.use(cookieParser());
app.use(express.json());
app.use("/auth", authRouter);
app.use("/routes", apiRouter);
app.use("/airoutes", aiRouter);
app.get("/", (_req, res) => res.send("SERVER LIVE"));
app.use((_req, res) => res.status(404).json({ success: false, message: "Route not found." }));

app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  if (error instanceof SyntaxError) return res.status(400).json({ success: false, message: "Invalid JSON request body." });
  console.error(error);
  return res.status(500).json({ success: false, message: "An unexpected server error occurred." });
});

const port = process.env.PORT || 8080;
connectDatabase(process.env.MONGO_URI as string).then(() => {
  app.listen(port, () => console.log(`Server live: http://localhost:${port}`));
}).catch(error => {
  console.error(error);
  process.exit(1);
});

require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const connectDB = require("./config/db");

const app = express();
app.disable("x-powered-by");
app.use(helmet());
const origins = (process.env.CLIENT_ORIGIN || "http://127.0.0.1:5500")
  .split(",").map(x => x.trim()).filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || origins.includes(origin)) return callback(null, true);
    return callback(new Error("Origin not allowed by CORS"));
  }
}));
app.use(express.json({ limit: "100kb" }));
app.use("/api/auth", rateLimit({ windowMs: 15 * 60 * 1000, limit: 30 }));

app.get("/", (req, res) => res.json({ name: "CLIMORA API", status: "running", version: "1.0.0" }));
app.use("/api/auth", require("./routes/auth"));
app.use("/api/campaigns", require("./routes/campaigns"));
app.use("/api/volunteers", require("./routes/volunteers"));
app.use("/api/users", require("./routes/users"));
app.use("/api/impact", require("./routes/impact"));

app.use((req, res) => res.status(404).json({ message: "API route not found" }));
app.use((err, req, res, next) => {
  console.error(err.message);
  if (err.message === "Origin not allowed by CORS") return res.status(403).json({ message: err.message });
  res.status(500).json({ message: "Internal server error" });
});

const port = process.env.PORT || 5000;
connectDB().then(() => {
  app.listen(port, () => console.log(`CLIMORA API running on port ${port}`));
}).catch(err => {
  console.error("Database connection failed:", err.message);
  process.exit(1);
});

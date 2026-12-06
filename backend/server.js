const path = require("path");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const env = require("./config/env");
const { notFound, errorHandler } = require("./middleware/errorHandler");

const app = express();
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors(env.CORS_ORIGINS.length ? { origin: env.CORS_ORIGINS } : {}));
app.use(express.json({ limit: "100kb" }));

app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/profile", require("./routes/profileRoutes"));
app.use("/api/bookings", require("./routes/bookingRoutes"));
app.use("/api", notFound);

app.use(express.static(path.join(__dirname, "..", "frontend")));
app.use(errorHandler);

app.listen(env.PORT, () => console.log(`RapidoGo running at http://localhost:${env.PORT}`));

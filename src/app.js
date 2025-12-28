const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const { clerkAuth } = require("./middleware/auth");
const healthRoutes = require("./routes/health");
const guitarRoutes = require("./routes/guitars");
const { notFoundHandler, errorHandler } = require("./middleware/error");

const app = express();

app.use(express.json({ limit: "2mb" }));
app.use(cors({ origin: process.env.CORS_ORIGIN || "*", credentials: true }));
app.use(morgan("dev"));

app.use(clerkAuth);

app.use("/api/health", healthRoutes);
app.use("/api/guitars", guitarRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;

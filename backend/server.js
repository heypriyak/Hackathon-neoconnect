const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const morgan = require("morgan");
const path = require("path");

const authRoutes = require("./routes/authRoutes");
const complaintRoutes = require("./routes/complaintRoutes");
const pollRoutes = require("./routes/pollRoutes");
const impactRoutes = require("./routes/impactRoutes");
const adminRoutes = require("./routes/adminRoutes");
const meetingMinuteRoutes = require("./routes/meetingMinuteRoutes");
const errorHandler = require("./middleware/errorHandler");
const initializeEscalationJob = require("./jobs/escalationJob");

dotenv.config();

const app = express();

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "NeoConnect API" });
});

app.use("/api/auth", authRoutes);
app.use("/api/complaints", complaintRoutes);
app.use("/api/polls", pollRoutes);
app.use("/api/impact", impactRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/meeting-minutes", meetingMinuteRoutes);

app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const cleanupLegacyUserIndexes = async () => {
  const usersCollection = mongoose.connection.db.collection("users");
  const indexes = await usersCollection.indexes();
  const legacyUsernameIndex = indexes.find((idx) => idx.name === "username_1");

  if (legacyUsernameIndex) {
    await usersCollection.dropIndex("username_1");
    // eslint-disable-next-line no-console
    console.log("Dropped legacy index: users.username_1");
  }
};

const bootstrap = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  await cleanupLegacyUserIndexes();
  initializeEscalationJob();
  app.listen(PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`NeoConnect backend running on port ${PORT}`);
  });
};

bootstrap().catch((error) => {
  // eslint-disable-next-line no-console
  console.error("Failed to start server", error);
  process.exit(1);
});

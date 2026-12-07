require("dotenv").config();
const engineRoutes = require("./modules/engine/engine.routes");
const staffRoutes = require("./modules/staff/staff.routes");
const express = require("express");
const cors = require("cors");

const adminRoutes = require("./modules/admin/admin.routes");
const authRoutes = require("./modules/auth/auth.routes");
const userRoutes = require("./modules/users/users.routes");
const trackingRoutes = require("./modules/tracking/tracking.routes");
const complaintRoutes = require("./modules/complaints/complaints.routes");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/engine", engineRoutes);
app.use("/api/staff", staffRoutes);
// uploaded files (attachments) access karanna
app.use("/uploads", express.static("uploads"));

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Complaint Management API is running"
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/complaints", complaintRoutes);
app.use("/api/complaints", trackingRoutes);
app.use("/api/tracking", trackingRoutes);
app.use("/api", adminRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
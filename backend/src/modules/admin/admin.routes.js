
const express = require("express");

const {
  getDepartments,
  createDepartment,
  getAdminComplaints,
  getAdminReports
} = require("./admin.controller");

const {
  authenticateToken,
  requireRole
} = require("../../middleware/auth.middleware");

const router = express.Router();

// Departments
router.get(
  "/departments",
  authenticateToken,
  getDepartments
);

router.post(
  "/departments",
  authenticateToken,
  requireRole("ADMIN"),
  createDepartment
);

// Admin only routes
router.get(
  "/admin/complaints",
  authenticateToken,
  requireRole("ADMIN"),
  getAdminComplaints
);

router.get(
  "/admin/reports",
  authenticateToken,
  requireRole("ADMIN"),
  getAdminReports
);

module.exports = router;

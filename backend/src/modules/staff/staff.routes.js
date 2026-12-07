const express = require("express");
const { authenticateToken, requireRole } = require("../../middleware/auth.middleware");
const controller = require("./staff.controller");

const router = express.Router();

router.get("/assigned", authenticateToken, requireRole("STAFF", "ADMIN"), controller.getAssigned);
router.put("/complaints/:id/resolve", authenticateToken, requireRole("STAFF", "ADMIN"), controller.resolve);

module.exports = router;
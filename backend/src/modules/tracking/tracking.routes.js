const express = require("express");
const { authenticateToken } = require("../../middleware/auth.middleware");
const controller = require("./tracking.controller");

const router = express.Router();

router.get("/:id/history", authenticateToken, controller.getHistory);
router.put("/:id/verify", authenticateToken, controller.verifyAndClose);
router.put("/:id/reopen", authenticateToken, controller.reopenComplaint);
router.post("/:id/notes", authenticateToken, controller.addFollowUpNote);

module.exports = router;
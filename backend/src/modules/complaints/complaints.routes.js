const express = require("express");
const multer = require("multer");
const { authenticateToken } = require("../../middleware/auth.middleware");
const controller = require("./complaints.controller");

const upload = multer({
  dest: "uploads/",
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

const router = express.Router();

router.post("/", authenticateToken, upload.single("attachment"), controller.create);
router.get("/my", authenticateToken, controller.getMine);
router.get("/:id", authenticateToken, controller.getOne);

module.exports = router;
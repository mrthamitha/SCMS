const express = require("express");
const controller = require("./engine.controller");

const router = express.Router();

router.post("/analyze", controller.analyze);

module.exports = router;
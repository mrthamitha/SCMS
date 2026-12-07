const { analyzeText } = require("./engine.service");

function analyze(req, res) {
  const text = req.body?.text;

  if (typeof text !== "string" || !text.trim()) {
    return res.status(400).json({
      success: false,
      message: "Text is required for analysis.",
    });
  }

  const result = analyzeText(text);
  return res.status(200).json({
    success: true,
    data: result,
    ...result,
  });
}

module.exports = { analyze };
const service = require("./complaints.service");

async function create(req, res) {
  try {
    const { title, description, location, category, priority, departmentId } = req.body;

    if (!title?.trim() || !description?.trim()) {
      return res.status(400).json({ success: false, message: "Title and description are required." });
    }

    // TODO: Sachintha ge engine eka ready unama methana analyze call karanna

    const complaint = await service.createComplaint({
      userId: req.user.id,
      title: title.trim(),
      description: description.trim(),
      location: location?.trim() || null,
      category: category || "General",
      priority: (priority || "MEDIUM").toUpperCase(),
      departmentId: departmentId || null,
      attachment: req.file ? req.file.path : null,
    });

    return res.status(201).json({ success: true, data: complaint });
  } catch (err) {
    console.error("Create complaint error:", err);
    return res.status(500).json({ success: false, message: "Server error." });
  }
}

async function getMine(req, res) {
  try {
    const complaints = await service.getMyComplaints(req.user.id);
    return res.json({ success: true, data: complaints });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Server error." });
  }
}

async function getOne(req, res) {
  try {
    const complaint = await service.getComplaintById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ success: false, message: "Complaint not found." });
    }
    return res.json({ success: true, data: complaint });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Server error." });
  }
}

module.exports = { create, getMine, getOne };
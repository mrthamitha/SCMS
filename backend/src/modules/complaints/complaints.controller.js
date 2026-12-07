const service = require("./complaints.service");
const { analyzeText } = require("../engine/engine.service");
const {
  findDepartmentIdByName,
  findLeastLoadedStaff,
} = require("../staff/staff.service");

async function create(req, res) {
  try {
    const { title, description, location, category, priority, departmentId } = req.body;

    if (!title?.trim() || !description?.trim()) {
      return res.status(400).json({ success: false, message: "Title and description are required." });
    }

    let analyzed = { category: "General", priority: "MEDIUM", department: "Facilities" };
    try {
      analyzed = analyzeText(`${title.trim()} ${description.trim()} ${location?.trim() || ""}`);
    } catch (engineErr) {
      console.error("Smart engine fallback:", engineErr.message);
    }

    let resolvedDepartmentId = departmentId ? Number(departmentId) : null;
    if (!resolvedDepartmentId) {
      try {
        resolvedDepartmentId = await findDepartmentIdByName(analyzed.department);
      } catch (deptErr) {
        console.error("Department lookup fallback:", deptErr.message);
      }
    }

    let assignedStaff = null;
    try {
      assignedStaff = await findLeastLoadedStaff();
    } catch (assignErr) {
      console.error("Auto-assign fallback:", assignErr.message);
    }

    const rawPriority = (priority || analyzed.priority || "MEDIUM").toUpperCase();
    const safePriority = ["LOW", "MEDIUM", "HIGH"].includes(rawPriority)
      ? rawPriority
      : "MEDIUM";

    const complaint = await service.createComplaint({
      userId: req.user.id,
      title: title.trim(),
      description: description.trim(),
      location: location?.trim() || null,
      category: category?.trim() || analyzed.category || "General",
      priority: safePriority,
      departmentId: resolvedDepartmentId,
      assignedTo: assignedStaff ? assignedStaff.id : null,
      assignedToName: assignedStaff ? assignedStaff.full_name : null,
      attachment: req.file ? req.file.path.replace(/\\/g, "/") : null,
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
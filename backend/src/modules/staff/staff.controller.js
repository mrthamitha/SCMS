const service = require("./staff.service");

async function getAssigned(req, res) {
  try {
    const complaints = await service.getAssignedComplaints(req.user.id);
    return res.json({
      success: true,
      data: complaints,
    });
  } catch (err) {
    console.error("Get assigned complaints error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error.",
    });
  }
}

async function resolve(req, res) {
  try {
    const complaintId = Number(req.params.id);
    if (!Number.isInteger(complaintId) || complaintId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint ID.",
      });
    }

    const rawNote =
      req.body?.resolution_note ?? req.body?.resolutionNote ?? req.body?.note;
    const resolutionNote =
      typeof rawNote === "string" && rawNote.trim()
        ? rawNote.trim()
        : "Resolved by staff and ready for reporter verification.";

    const updated = await service.resolveComplaint({
      complaintId,
      staffId: req.user.id,
      role: req.user.role,
      resolutionNote,
    });

    return res.json({
      success: true,
      message: "Complaint marked as RESOLVED.",
      data: updated,
    });
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({
        success: false,
        message: err.message,
      });
    }
    console.error("Resolve complaint error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error.",
    });
  }
}

module.exports = { getAssigned, resolve };
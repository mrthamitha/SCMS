const service = require("./tracking.service");

function parseComplaintId(rawId) {
  const id = Number(rawId);
  return Number.isInteger(id) && id > 0 ? id : null;
}

async function getHistory(req, res) {
  try {
    const complaintId = parseComplaintId(req.params.id);
    if (!complaintId) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint ID.",
      });
    }

    const complaint = await service.getComplaintById(complaintId);
    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found.",
      });
    }

    // USER can only view own complaint history; STAFF and ADMIN can view all
    if (req.user.role === "USER" && complaint.user_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to view this complaint history.",
      });
    }

    const history = await service.getHistoryByComplaintId(complaint);
    return res.json({
      success: true,
      data: history,
    });
  } catch (err) {
    console.error("Get complaint history error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error.",
    });
  }
}

async function verifyAndClose(req, res) {
  try {
    const complaintId = parseComplaintId(req.params.id);
    if (!complaintId) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint ID.",
      });
    }

    const complaint = await service.getComplaintById(complaintId);
    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found.",
      });
    }

    // E2E-STU-08: Only original submitter can verify and close
    if (complaint.user_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Only the user who submitted this complaint can verify and close it.",
      });
    }

    if (complaint.status === "VERIFIED_CLOSED") {
      return res.status(400).json({
        success: false,
        message: "Complaint is already verified and closed.",
      });
    }

    if (complaint.status !== "RESOLVED") {
      return res.status(400).json({
        success: false,
        message: "Only RESOLVED complaints can be verified and closed.",
      });
    }

    const note =
      typeof req.body?.note === "string" && req.body.note.trim()
        ? req.body.note.trim()
        : "Reporter confirmed the resolution and closed the complaint.";

    await service.updateComplaintStatus({
      complaintId,
      oldStatus: complaint.status,
      newStatus: "VERIFIED_CLOSED",
      userId: req.user.id,
      note,
    });

    return res.json({
      success: true,
      message: "Complaint verified and closed successfully.",
      data: {
        id: complaintId,
        status: "VERIFIED_CLOSED",
      },
    });
  } catch (err) {
    console.error("Verify complaint error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error.",
    });
  }
}

async function reopenComplaint(req, res) {
  try {
    const complaintId = parseComplaintId(req.params.id);
    if (!complaintId) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint ID.",
      });
    }

    const complaint = await service.getComplaintById(complaintId);
    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found.",
      });
    }

    if (complaint.user_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Only the user who submitted this complaint can reopen it.",
      });
    }

    if (!["RESOLVED", "VERIFIED_CLOSED"].includes(complaint.status)) {
      return res.status(400).json({
        success: false,
        message: "Only RESOLVED or VERIFIED_CLOSED complaints can be reopened.",
      });
    }

    const note =
      typeof req.body?.note === "string" && req.body.note.trim()
        ? req.body.note.trim()
        : "Issue still persists; reopened by reporter for follow-up inspection.";

    await service.updateComplaintStatus({
      complaintId,
      oldStatus: complaint.status,
      newStatus: "IN_PROGRESS",
      userId: req.user.id,
      note,
    });

    return res.json({
      success: true,
      message: "Complaint reopened and moved back to IN_PROGRESS.",
      data: {
        id: complaintId,
        status: "IN_PROGRESS",
      },
    });
  } catch (err) {
    console.error("Reopen complaint error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error.",
    });
  }
}

async function addFollowUpNote(req, res) {
  try {
    const complaintId = parseComplaintId(req.params.id);
    if (!complaintId) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint ID.",
      });
    }

    const note = typeof req.body?.note === "string" ? req.body.note.trim() : "";
    if (!note) {
      return res.status(400).json({
        success: false,
        message: "Follow-up note cannot be empty.",
      });
    }

    const complaint = await service.getComplaintById(complaintId);
    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found.",
      });
    }

    if (req.user.role === "USER" && complaint.user_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to comment on this complaint.",
      });
    }

    const historyId = await service.addStatusHistory({
      complaintId,
      oldStatus: complaint.status,
      newStatus: complaint.status,
      changedBy: req.user.id,
      note,
    });

    return res.status(201).json({
      success: true,
      message: "Follow-up note added.",
      data: { id: historyId, complaintId, note },
    });
  } catch (err) {
    console.error("Add follow-up note error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error.",
    });
  }
}

module.exports = {
  getHistory,
  verifyAndClose,
  reopenComplaint,
  addFollowUpNote,
};

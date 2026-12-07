const db = require("../../config/db");

/**
 * Reusable helper so other modules (complaints, staff) can also log status changes.
 */
async function addStatusHistory({
  complaintId,
  oldStatus = null,
  newStatus,
  changedBy = null,
  note = null,
}) {
  const [result] = await db.promise().execute(
    `INSERT INTO status_history (complaint_id, old_status, new_status, changed_by, note)
     VALUES (?, ?, ?, ?, ?)`,
    [complaintId, oldStatus, newStatus, changedBy, note]
  );
  return result.insertId;
}

async function getComplaintById(complaintId) {
  const [rows] = await db.promise().execute(
    `SELECT c.id,
            c.user_id,
            c.status,
            c.title,
            c.description,
            c.created_at,
            u.full_name AS reporter_name
     FROM complaints c
     LEFT JOIN users u ON c.user_id = u.id
     WHERE c.id = ?`,
    [complaintId]
  );
  return rows[0] || null;
}

async function getHistoryByComplaintId(complaint) {
  const [rows] = await db.promise().execute(
    `SELECT sh.id,
            sh.complaint_id,
            sh.old_status,
            sh.new_status,
            sh.changed_by,
            u.full_name AS changed_by_name,
            u.role AS changed_by_role,
            sh.note,
            sh.created_at
     FROM status_history sh
     LEFT JOIN users u ON sh.changed_by = u.id
     WHERE sh.complaint_id = ?
     ORDER BY sh.created_at DESC, sh.id DESC`,
    [complaint.id]
  );

  // Seed complaints walatath mulma SUBMITTED event eka timeline eke pennanna
  const hasSubmittedEvent = rows.some(
    (r) => r.new_status === "SUBMITTED" && r.old_status === null
  );

  if (!hasSubmittedEvent) {
    rows.push({
      id: 0,
      complaint_id: complaint.id,
      old_status: null,
      new_status: "SUBMITTED",
      changed_by: complaint.user_id,
      changed_by_name: complaint.reporter_name || "Student",
      changed_by_role: "USER",
      note: complaint.description || "Complaint submitted.",
      created_at: complaint.created_at,
    });
  }

  return rows;
}

async function updateComplaintStatus({
  complaintId,
  oldStatus,
  newStatus,
  userId,
  note,
}) {
  const conn = await db.promise().getConnection();
  try {
    await conn.beginTransaction();

    await conn.execute(
      `UPDATE complaints SET status = ? WHERE id = ?`,
      [newStatus, complaintId]
    );

    const [histResult] = await conn.execute(
      `INSERT INTO status_history (complaint_id, old_status, new_status, changed_by, note)
       VALUES (?, ?, ?, ?, ?)`,
      [complaintId, oldStatus, newStatus, userId, note]
    );

    await conn.commit();
    return histResult.insertId;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

module.exports = {
  addStatusHistory,
  getComplaintById,
  getHistoryByComplaintId,
  updateComplaintStatus,
};
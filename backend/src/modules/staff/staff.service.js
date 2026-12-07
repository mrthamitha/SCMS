const db = require("../../config/db");

async function findDepartmentIdByName(departmentName) {
  if (!departmentName) return null;
  const [rows] = await db.promise().execute(
    `SELECT id FROM departments
     WHERE LOWER(name) = LOWER(?) AND is_active = TRUE
     LIMIT 1`,
    [departmentName.trim()]
  );
  return rows[0] ? rows[0].id : null;
}

async function findLeastLoadedStaff() {
  const [rows] = await db.promise().execute(
    `SELECT u.id,
            u.full_name,
            u.email,
            COUNT(CASE WHEN c.status IN ('SUBMITTED', 'ASSIGNED', 'IN_PROGRESS') THEN 1 END) AS active_count
     FROM users u
     LEFT JOIN complaints c ON c.assigned_to = u.id
     WHERE u.role = 'STAFF' AND u.is_active = TRUE
     GROUP BY u.id, u.full_name, u.email
     ORDER BY active_count ASC, u.id ASC
     LIMIT 1`
  );
  return rows[0] || null;
}

async function getAssignedComplaints(staffId) {
  const [rows] = await db.promise().execute(
    `SELECT c.*,
            d.name AS department_name,
            u.full_name AS reporter_name,
            s.full_name AS assigned_to_name,
            (
              SELECT sh.note
              FROM status_history sh
              WHERE sh.complaint_id = c.id AND sh.new_status = 'RESOLVED'
              ORDER BY sh.created_at DESC, sh.id DESC
              LIMIT 1
            ) AS resolution_note
     FROM complaints c
     LEFT JOIN departments d ON c.department_id = d.id
     LEFT JOIN users u ON c.user_id = u.id
     LEFT JOIN users s ON c.assigned_to = s.id
     WHERE c.assigned_to = ?
     ORDER BY c.created_at DESC`,
    [staffId]
  );
  return rows;
}

async function resolveComplaint({ complaintId, staffId, role, resolutionNote }) {
  const conn = await db.promise().getConnection();
  try {
    await conn.beginTransaction();

    const [rows] = await conn.execute(
      `SELECT id, status, assigned_to FROM complaints WHERE id = ? LIMIT 1`,
      [complaintId]
    );
    const complaint = rows[0];

    if (!complaint) {
      const err = new Error("Complaint not found.");
      err.statusCode = 404;
      throw err;
    }

    if (role === "STAFF" && complaint.assigned_to && complaint.assigned_to !== staffId) {
      const err = new Error("You are not assigned to this complaint.");
      err.statusCode = 403;
      throw err;
    }

    if (complaint.status === "VERIFIED_CLOSED") {
      const err = new Error("Complaint is already verified and closed.");
      err.statusCode = 400;
      throw err;
    }

    await conn.execute(
      `UPDATE complaints SET status = 'RESOLVED' WHERE id = ?`,
      [complaintId]
    );

    await conn.execute(
      `INSERT INTO status_history (complaint_id, old_status, new_status, changed_by, note)
       VALUES (?, ?, 'RESOLVED', ?, ?)`,
      [complaintId, complaint.status, staffId, resolutionNote]
    );

    await conn.commit();

    return {
      id: complaintId,
      status: "RESOLVED",
      resolution_note: resolutionNote,
    };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

module.exports = {
  findDepartmentIdByName,
  findLeastLoadedStaff,
  getAssignedComplaints,
  resolveComplaint,
};
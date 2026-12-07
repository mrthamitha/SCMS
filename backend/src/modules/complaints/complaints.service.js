const db = require("../../config/db");

async function createComplaint(data) {
  const conn = await db.promise().getConnection();
  try {
    await conn.beginTransaction();

    const initialStatus = data.assignedTo ? "ASSIGNED" : "SUBMITTED";

    const [result] = await conn.execute(
      `INSERT INTO complaints
       (user_id, title, description, location, category, priority, status, department_id, assigned_to, attachment)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.userId,
        data.title,
        data.description,
        data.location,
        data.category,
        data.priority,
        initialStatus,
        data.departmentId,
        data.assignedTo || null,
        data.attachment,
      ]
    );

    const complaintId = result.insertId;

    await conn.execute(
      `INSERT INTO status_history (complaint_id, old_status, new_status, changed_by, note)
       VALUES (?, NULL, 'SUBMITTED', ?, ?)`,
      [complaintId, data.userId, "Complaint submitted."]
    );

    if (data.assignedTo) {
      await conn.execute(
        `INSERT INTO status_history (complaint_id, old_status, new_status, changed_by, note)
         VALUES (?, 'SUBMITTED', 'ASSIGNED', ?, ?)`,
        [
          complaintId,
          data.userId,
          data.assignedToName
            ? `Auto-assigned to ${data.assignedToName}.`
            : "Auto-assigned to available staff member.",
        ]
      );
    }

    await conn.commit();
    return {
      id: complaintId,
      status: initialStatus,
      ...data,
    };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

async function getMyComplaints(userId) {
  const [rows] = await db.promise().execute(
    `SELECT c.*,
            d.name AS department_name,
            s.full_name AS assigned_to_name
     FROM complaints c
     LEFT JOIN departments d ON c.department_id = d.id
     LEFT JOIN users s ON c.assigned_to = s.id
     WHERE c.user_id = ?
     ORDER BY c.created_at DESC`,
    [userId]
  );
  return rows;
}

async function getComplaintById(id) {
  const [rows] = await db.promise().execute(
    `SELECT c.*,
            d.name AS department_name,
            u.full_name AS reporter_name,
            s.full_name AS assigned_to_name
     FROM complaints c
     LEFT JOIN departments d ON c.department_id = d.id
     LEFT JOIN users u ON c.user_id = u.id
     LEFT JOIN users s ON c.assigned_to = s.id
     WHERE c.id = ?`,
    [id]
  );
  return rows[0] || null;
}

module.exports = { createComplaint, getMyComplaints, getComplaintById };
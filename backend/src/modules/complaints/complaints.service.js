const db = require("../../config/db");

async function createComplaint(data) {
  const [result] = await db.promise().execute(
    `INSERT INTO complaints
     (user_id, title, description, location, category, priority, status, department_id, attachment)
     VALUES (?, ?, ?, ?, ?, ?, 'SUBMITTED', ?, ?)`,
    [data.userId, data.title, data.description, data.location,
     data.category, data.priority, data.departmentId, data.attachment]
  );
  return { id: result.insertId, status: "SUBMITTED", ...data };
}

async function getMyComplaints(userId) {
  const [rows] = await db.promise().execute(
    `SELECT c.*, d.name AS department_name
     FROM complaints c
     LEFT JOIN departments d ON c.department_id = d.id
     WHERE c.user_id = ?
     ORDER BY c.created_at DESC`,
    [userId]
  );
  return rows;
}

async function getComplaintById(id) {
  const [rows] = await db.promise().execute(
    `SELECT c.*, d.name AS department_name, u.full_name AS reporter_name
     FROM complaints c
     LEFT JOIN departments d ON c.department_id = d.id
     LEFT JOIN users u ON c.user_id = u.id
     WHERE c.id = ?`,
    [id]
  );
  return rows[0] || null;
}

module.exports = { createComplaint, getMyComplaints, getComplaintById };
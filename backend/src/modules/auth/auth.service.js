
const db = require("../../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

// =====================================
// REGISTER USER
// =====================================

async function registerUser({
  fullName,
  registrationNo,
  email,
  faculty,
  accountType,
  password
}) {
  const normalizedEmail = email.trim().toLowerCase();
  const normalizedRegNo = registrationNo.trim();

  // Check duplicate email or registration number
  const [existingUsers] = await db.promise().execute(
    `SELECT id FROM users
     WHERE email = ? OR registration_no = ?`,
    [normalizedEmail, normalizedRegNo]
  );

  if (existingUsers.length > 0) {
    const error = new Error(
      "Email or registration number is already registered."
    );
    error.statusCode = 409;
    throw error;
  }

  // Hash password
  const passwordHash = await bcrypt.hash(password, 12);

  // Student = USER, Staff = STAFF
  const userRole =
    accountType === "staff" ? "STAFF" : "USER";

  // Save user
  const [result] = await db.promise().execute(
    `INSERT INTO users
    (
      full_name,
      registration_no,
      email,
      faculty,
      password_hash,
      role
    )
    VALUES (?, ?, ?, ?, ?, ?)`,
    [
      fullName.trim(),
      normalizedRegNo,
      normalizedEmail,
      faculty.trim(),
      passwordHash,
      userRole
    ]
  );

  return {
    id: result.insertId,
    fullName: fullName.trim(),
    registrationNo: normalizedRegNo,
    email: normalizedEmail,
    faculty: faculty.trim(),
    role: userRole
  };
}

// =====================================
// LOGIN USER
// =====================================

async function loginUser({ identifier, password }) {
  const normalizedIdentifier = identifier.trim().toLowerCase();

  // Login using email OR registration number
  const [users] = await db.promise().execute(
    `SELECT
       id,
       full_name,
       registration_no,
       email,
       faculty,
       password_hash,
       role,
       is_active
     FROM users
     WHERE LOWER(email) = ?
        OR LOWER(registration_no) = ?
     LIMIT 1`,
    [normalizedIdentifier, normalizedIdentifier]
  );

  if (users.length === 0) {
    const error = new Error("Invalid email or registration number.");
    error.statusCode = 401;
    throw error;
  }

  const user = users[0];

  if (!user.is_active) {
    const error = new Error("This account is inactive.");
    error.statusCode = 403;
    throw error;
  }

  // Check password
  const passwordMatches = await bcrypt.compare(
    password,
    user.password_hash
  );

  if (!passwordMatches) {
    const error = new Error("Invalid email or password.");
    error.statusCode = 401;
    throw error;
  }

  // Check JWT configuration
  if (!process.env.JWT_SECRET ||
      process.env.JWT_SECRET.length < 32) {
    throw new Error("JWT_SECRET is missing or too short.");
  }

  // Generate token
  const token = jwt.sign(
    {
      id: user.id,
      role: user.role
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "2h"
    }
  );

  return {
    token,
    user: {
      id: user.id,
      fullName: user.full_name,
      registrationNo: user.registration_no,
      email: user.email,
      faculty: user.faculty,
      role: user.role
    }
  };
}

module.exports = {
  registerUser,
  loginUser
};

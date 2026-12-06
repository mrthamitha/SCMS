
const { registerUser, loginUser } = require("./auth.service");

// =====================================
// REGISTER
// =====================================

async function register(req, res) {
  try {
    const {
      fullName,
      registrationNo,
      email,
      faculty,
      accountType,
      password
    } = req.body || {};

    if (
      !fullName ||
      !registrationNo ||
      !email ||
      !faculty ||
      !accountType ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "All registration fields are required."
      });
    }

    if (
      typeof fullName !== "string" ||
      typeof registrationNo !== "string" ||
      typeof email !== "string" ||
      typeof faculty !== "string" ||
      typeof password !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid registration data."
      });
    }

    if (!["student", "staff"].includes(accountType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid account type."
      });
    }

    if (
      fullName.trim().length < 2 ||
      fullName.trim().length > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Full name must be between 2 and 100 characters."
      });
    }

    if (registrationNo.trim().length > 100) {
      return res.status(400).json({
        success: false,
        message: "Invalid registration number."
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (
      !emailPattern.test(normalizedEmail) ||
      normalizedEmail.length > 255
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address."
      });
    }

    if (faculty.trim().length > 150) {
      return res.status(400).json({
        success: false,
        message: "Invalid faculty name."
      });
    }

    if (password.length < 8 || password.length > 72) {
      return res.status(400).json({
        success: false,
        message: "Password must be between 8 and 72 characters."
      });
    }

    const user = await registerUser({
      fullName,
      registrationNo,
      email: normalizedEmail,
      faculty,
      accountType,
      password
    });

    return res.status(201).json({
      success: true,
      message: "Registration successful.",
      user
    });

  } catch (error) {
    if (error.statusCode === 409) {
      return res.status(409).json({
        success: false,
        message: error.message
      });
    }

    console.error("Registration error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to register user. Please try again."
    });
  }
}

// =====================================
// LOGIN
// =====================================

async function login(req, res) {
  try {
    const body = req.body || {};
    const identifier = body.identifier || body.email;
    const { password } = body;

    if (
      typeof identifier !== "string" ||
      typeof password !== "string" ||
      !identifier.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Email or registration number and password are required."
      });
    }

    if (
      identifier.trim().length > 255 ||
      password.length > 72
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid login details."
      });
    }

    const result = await loginUser({
      identifier,
      password
    });

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      token: result.token,
      user: result.user
    });

  } catch (error) {
    if (
      error.statusCode === 401 ||
      error.statusCode === 403
    ) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message
      });
    }

    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to log in. Please try again."
    });
  }
}

module.exports = {
  register,
  login
};

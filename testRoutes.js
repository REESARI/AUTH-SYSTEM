// Secret key for JWT signing & verification
const SECRET_KEY = "mysecretkey";

console.log("this route file is loaded");

// Import required modules
const express = require("express");
const router = express.Router(); // Router to define APIs
const db = require("../config/db"); // DB connection
const bcrypt = require("bcrypt"); // For password hashing
const jwt = require("jsonwebtoken"); // For token generation
const authMiddleware = require("../middleware/authMiddleware"); // Auth check
const roleMiddleware = require("../middleware/roleMiddleware"); // Role check

// -------------------- ADMIN ROUTE --------------------
// Only accessible if:
// 1. User is logged in (authMiddleware)
// 2. User role is "admin" (roleMiddleware)
router.get("/admin", authMiddleware, roleMiddleware("admin"), (req, res) => {
    res.send("Welcome Admin ");
});

// -------------------- TEST ROUTE --------------------
// Simple route to check if API is working
router.get("/", (req, res) => {
    res.send("API is working");
});

// -------------------- REGISTER --------------------
router.post("/register", async (req, res) => {

    // Get user data from request body
    const { name, email, password } = req.body;

    try {
        console.log("incoming password:", password);

        // Hash password before storing (security)
        const hashedPassword = await bcrypt.hash(password, 10);

        console.log("hashed password:", hashedPassword);

        // Insert user into database
        const query = "INSERT INTO users (name, email, password) VALUES (?, ?, ?)";
        await db.execute(query, [name, email, hashedPassword]);

        res.send("User registered successfully");

    } catch (error) {
        console.log("FULL ERROR:", error);
        res.status(500).send(error.message);
    }
});

// -------------------- LOGIN --------------------
router.post("/login", async (req, res) => {

    const { email, password } = req.body;

    try {
        // Find user by email
        const query = "SELECT * FROM users WHERE email = ?";
        const [rows] = await db.execute(query, [email]);

        // If no user found
        if (rows.length === 0) {
            return res.status(400).send("User not found ");
        }

        const user = rows[0];

        // Compare entered password with hashed password
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(400).send("Invalid password ");
        }

        // First login check → force reset
        if (user.firstLogin) {
            return res.send("First Login - please reset your password");
        }

        // Generate JWT token
        const token = jwt.sign(
            { id: user.id, email: user.email }, // payload
            SECRET_KEY, // secret key
            { expiresIn: "1h" } // token expiry
        );

        // Send token to client
        res.json({
            message: "Login successful ",
            token: token
        });

    } catch (error) {
        console.log(error);
        res.status(500).send("Server error");
    }
});

// -------------------- DASHBOARD (PROTECTED) --------------------
// Only logged-in users can access
router.get("/dashboard", authMiddleware, (req, res) => {
    res.send(`Welcome user ${req.user.email} `);
});

// -------------------- FORGOT PASSWORD --------------------
router.post("/forgot-password", async (req, res) => {

    console.log("FORGOT API HIT");

    const { email } = req.body;

    try {
        // Check if user exists
        const [rows] = await db.execute(
            "SELECT * FROM users WHERE email = ?", 
            [email]
        );

        if (rows.length === 0) {
            return res.status(400).send("User not found ");
        }

        // Generate random reset token
        const token = Math.random().toString(36).substring(2);

        // Set expiry (15 minutes)
        const expiry = new Date(Date.now() + 15 * 60 * 1000);

        // Store token + expiry in DB
        await db.execute(
            "UPDATE users SET resetToken=?, resetTokenExpiry=? WHERE email=?",
            [token, expiry, email]
        );

        // Send token (for testing purpose)
        res.send(`Reset token generated: ${token} `);

    } catch (error) {
        console.log(error);
        res.status(500).send("Error");
    }
});

// -------------------- RESET PASSWORD --------------------
router.post("/reset-password", async (req, res) => {

    console.log("RESET API HIT");

    const { token, newPassword } = req.body;

    try {
        // 1. Find user using token
        const [rows] = await db.execute(
            "SELECT * FROM users WHERE resetToken=?",
            [token]
        );

        if (rows.length === 0) {
            return res.status(400).send("Invalid token ");
        }

        const user = rows[0];

        // 2. Check if token expired
        if (new Date() > user.resetTokenExpiry) {
            return res.status(400).send("Token expired ");
        }

        // 3. Hash new password
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // 4. Update password + clear token + mark firstLogin false
        await db.execute(
            "UPDATE users SET password=?, resetToken=NULL, resetTokenExpiry=NULL, firstLogin=false WHERE id=?",
            [hashedPassword, user.id]
        );

        res.send("Password reset successful ");

    } catch (error) {
        console.log(error);
        res.status(500).send("Error");
    }
});

// Export router
module.exports = router;

const express = require("express");

const {
    register,
    login
} = require("../controllers/authController");

const {
    authenticate,
    staffOnly,
    customerOnly
} = require("../middleware/authMiddleware");

const router = express.Router();

// Public Routes
router.post("/register", register);

router.post("/login", login);

// Protected Route
router.get("/profile", authenticate, (req, res) => {
    res.json({
        message: "Profile accessed successfully",
        user: req.user
    });
});

// Staff Test Route
router.get("/staff-test", authenticate, staffOnly, (req, res) => {
    res.json({
        message: "Welcome to Staff Dashboard"
    });
});

// Customer Test Route
router.get("/customer-test", authenticate, customerOnly, (req, res) => {
    res.json({
        message: "Welcome to Customer Portal"
    });
});

module.exports = router;

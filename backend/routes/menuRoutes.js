
const express = require("express");

const {
    getMenuItems,
    getMenuItem,
    addMenuItem,
    updateMenuItem,
    deleteMenuItem
} = require("../controllers/menuController");

const {
    authenticate,
    staffOnly
} = require("../middleware/authMiddleware");

const router = express.Router();

// Public Routes
router.get("/", getMenuItems);

router.get("/:id", getMenuItem);

// Staff Routes
router.post("/", authenticate, staffOnly, addMenuItem);

router.put("/:id", authenticate, staffOnly, updateMenuItem);

router.delete("/:id", authenticate, staffOnly, deleteMenuItem);

module.exports = router;

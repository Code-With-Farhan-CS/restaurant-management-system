
const express = require("express");

const {
    getCategories,
    addCategory,
    updateCategory,
    deleteCategory
} = require("../controllers/categoryController");

const {
    authenticate,
    staffOnly
} = require("../middleware/authMiddleware");

const router = express.Router();

// Public Route
router.get("/", getCategories);

// Staff Routes
router.post("/", authenticate, staffOnly, addCategory);

router.put("/:id", authenticate, staffOnly, updateCategory);

router.delete("/:id", authenticate, staffOnly, deleteCategory);

module.exports = router;

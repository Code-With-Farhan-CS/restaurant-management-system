const express = require("express");

const {
    placeOrder,
    getMyOrders,
    getAllOrders,
    updateOrderStatus
} = require("../controllers/orderController");

const {
    authenticate,
    customerOnly,
    staffOnly
} = require("../middleware/authMiddleware");

const router = express.Router();

// Customer
router.post("/", authenticate, customerOnly, placeOrder);

router.get("/mine", authenticate, customerOnly, getMyOrders);

// Staff
router.get("/", authenticate, staffOnly, getAllOrders);

router.patch(
    "/:id/status",
    authenticate,
    staffOnly,
    updateOrderStatus
);

module.exports = router;
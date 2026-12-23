const express = require("express");

const {
    getAvailableTables,
    createReservation,
    getMyReservations,
    getAllReservations,
    updateReservationStatus
} = require("../controllers/reservationController");

const {
    authenticate,
    customerOnly,
    staffOnly
} = require("../middleware/authMiddleware");

const router = express.Router();

router.get(
    "/available",
    authenticate,
    customerOnly,
    getAvailableTables
);

router.post(
    "/",
    authenticate,
    customerOnly,
    createReservation
);

router.get(
    "/mine",
    authenticate,
    customerOnly,
    getMyReservations
);

router.get(
    "/",
    authenticate,
    staffOnly,
    getAllReservations
);

router.patch(
    "/:id/status",
    authenticate,
    staffOnly,
    updateReservationStatus
);

module.exports = router;